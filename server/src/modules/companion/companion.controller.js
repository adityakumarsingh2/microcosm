import { AppError } from "../../shared/errors/app-error.js";
import { env } from "../../config/env.js";
import { workspaceService } from "../workspaces/workspace.service.js";
import { notebookService } from "../notebooks/notebook.service.js";
import { pageService } from "../pages/page.service.js";

export const chatWithCompanion = async (req, res, next) => {
  try {
    const { prompt, workspaceId, scope, notebookId, pageId } = req.body;

    if (typeof prompt !== "string" || !prompt.trim()) {
      throw new AppError("Prompt is required", 400, "VALIDATION_ERROR");
    }

    const userId = req.user._id;
    if (workspaceId) {
      await workspaceService.getOwnedWorkspace(userId, workspaceId);
    }
    if (notebookId) {
      await notebookService.getOwnedNotebook(userId, notebookId);
    }
    if (pageId) {
      await pageService.getOwnedPage(userId, pageId);
    }

    const aiUrl = env.pythonAiServiceUrl;
    const internalToken = env.internalServiceToken;

    const requestBody = {
      prompt: prompt.trim(),
      workspaceId: workspaceId || null,
      scope: scope || "workspace",
      notebookId: notebookId || null,
      pageId: pageId || null,
    };

    const response = await fetch(`${aiUrl}/internal/v1/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-internal-token": internalToken,
      },
      body: JSON.stringify(requestBody),
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Service Error:", errorText);
      throw new AppError("Failed to communicate with AI service", 502);
    }

    const data = await response.json();

    return res.status(200).json({
      success: true,
      data: {
        response: data.response,
        sources: data.sources || [],
      },
    });
  } catch (error) {
    next(error);
  }
};
