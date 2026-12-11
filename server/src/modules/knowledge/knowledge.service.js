/**
 * knowledge.service.js
 *
 * Internal service that bridges the Node.js backend to the Python AI service
 * for page indexing. This is NOT a public API route — it is called internally
 * from page.service.js after saves.
 */

import { env } from "../../config/env.js";

const AI_SERVICE_URL = env.pythonAiServiceUrl;
const INTERNAL_TOKEN = env.internalServiceToken;

/**
 * Convert page blocks to the format expected by the Python indexing endpoint.
 * Strips Mongoose document overhead and ensures content is a plain string.
 */
function serializeBlocks(blocks) {
  return blocks.map((block) => ({
    blockId: block.blockId,
    type: block.type,
    content:
      typeof block.content === "string"
        ? block.content
        : block.content == null
          ? ""
          : JSON.stringify(block.content),
    position: block.position,
  }));
}

/**
 * Call the Python AI service to index a page's blocks into Qdrant.
 * This is fire-and-forget from the caller's perspective.
 *
 * @param {object} page - Mongoose Page document (already saved)
 * @param {string} notebookId - The notebook this page belongs to
 * @param {string} sectionId  - The section this page belongs to
 */
export async function indexPage(page, notebookId, sectionId) {
  const payload = {
    pageId: page._id.toString(),
    workspaceId: page.workspaceId.toString(),
    notebookId: notebookId.toString(),
    sectionId: sectionId.toString(),
    pageTitle: page.title,
    blocks: serializeBlocks(page.blocks),
  };

  try {
    const response = await fetch(`${AI_SERVICE_URL}/internal/v1/index/page`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-token": INTERNAL_TOKEN,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error(`[KnowledgeService] Indexing failed for page ${page._id}: ${text}`);
      return { success: false };
    }

    const data = await response.json();
    console.log(
      `[KnowledgeService] Indexed page ${page._id}: ${data.chunksIndexed} chunks (${data.status})`
    );
    return {
      success: true,
      empty: data.status === "empty",
      chunksIndexed: data.chunksIndexed,
    };
  } catch (err) {
    console.error(`[KnowledgeService] Network error indexing page ${page._id}:`, err.message);
    return { success: false };
  }
}

export async function deletePageIndex(pageId) {
  try {
    const response = await fetch(`${AI_SERVICE_URL}/internal/v1/index/page/${pageId}`, {
      method: "DELETE",
      headers: {
        "x-internal-token": INTERNAL_TOKEN,
      },
      signal: AbortSignal.timeout(10000),
    });
    return response.ok;
  } catch (err) {
    console.error(`[KnowledgeService] Error deleting page index ${pageId}:`, err.message);
    return false;
  }
}

/**
 * Trigger indexing only if the page's knowledgeStatus is "pending" or "failed",
 * or clear stale vectors if "not_indexed".
 * Uses updatedAt optimistic check so stale jobs do not overwrite newer edits.
 *
 * @param {object} page - Mongoose Page document
 */
export async function triggerIndexIfNeeded(page) {
  if (page.knowledgeStatus === "not_indexed") {
    await deletePageIndex(page._id.toString());
    return;
  }
  if (page.knowledgeStatus !== "pending" && page.knowledgeStatus !== "failed") return;

  const expectedUpdatedAt = page.updatedAt;
  const result = await indexPage(page, page.notebookId, page.sectionId);

  // Extract tags from page blocks if indexing succeeded with content
  let extractedTags = null;
  if (result.success && !result.empty && page.blocks && page.blocks.length > 0) {
    try {
      const textContent = page.blocks
        .map((b) => (typeof b.content === "string" ? b.content : ""))
        .filter(Boolean)
        .join("\n");

      if (textContent.trim()) {
        const response = await fetch(`${AI_SERVICE_URL}/internal/v1/index/analyze/tags`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-internal-token": INTERNAL_TOKEN,
          },
          body: JSON.stringify({ text: textContent }),
          signal: AbortSignal.timeout(15000),
        });

        if (response.ok) {
          const resJson = await response.json();
          if (Array.isArray(resJson.tags)) {
            extractedTags = resJson.tags;
          }
        }
      }
    } catch (tagErr) {
      console.error("[KnowledgeService] Failed to extract tags:", tagErr.message);
    }
  }

  const nextStatus = result.success ? (result.empty ? "not_indexed" : "indexed") : "failed";
  const updateFields = { knowledgeStatus: nextStatus };
  if (extractedTags !== null) {
    updateFields.tags = extractedTags;
  }

  const { Page } = await import("../pages/page.model.js");
  await Page.updateOne(
    { _id: page._id, updatedAt: expectedUpdatedAt },
    updateFields
  );
}

/**
 * Call the Python AI service to get pages semantically related to a given page.
 */
export async function getRelatedPagesFromAi(pageId, workspaceId) {
  try {
    const response = await fetch(
      `${AI_SERVICE_URL}/internal/v1/index/page/${pageId}/related?workspaceId=${workspaceId}`,
      {
        method: "GET",
        headers: {
          "x-internal-token": INTERNAL_TOKEN,
        },
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!response.ok) {
      return [];
    }

    const data = await response.json();
    return data.related || []; // returns list of { pageId, score }
  } catch (err) {
    console.error("[KnowledgeService] Error fetching related pages:", err.message);
    return [];
  }
}

