import { AppError } from "../../shared/errors/app-error.js";
import { isValidObjectId } from "../../shared/utils/object-id.js";
import { workspaceService } from "../workspaces/workspace.service.js";
import { Notebook } from "./notebook.model.js";
import { Section } from "../sections/section.model.js";
import { Page } from "../pages/page.model.js";
import { deletePageIndex } from "../knowledge/knowledge.service.js";

class NotebookService {
  async list(userId, workspaceId) {
    await workspaceService.getOwnedWorkspace(userId, workspaceId);
    const notebooks = await Notebook.find({ workspaceId, ownerId: userId, status: "active" }).sort({ position: 1 });
    return notebooks.map((notebook) => notebook.toJSONView());
  }

  async create(userId, workspaceId, payload) {
    await workspaceService.getOwnedWorkspace(userId, workspaceId);
    const notebook = await Notebook.create({
      workspaceId,
      ownerId: userId,
      title: payload.title,
      description: payload.description || "",
      position: payload.position || Date.now(),
    });
    return notebook.toJSONView();
  }

  async getOwnedNotebook(userId, notebookId) {
    if (!isValidObjectId(notebookId)) {
      throw new AppError("Notebook not found", 404, "NOTEBOOK_NOT_FOUND");
    }

    const notebook = await Notebook.findOne({ _id: notebookId, ownerId: userId, status: "active" });

    if (!notebook) {
      throw new AppError("Notebook not found", 404, "NOTEBOOK_NOT_FOUND");
    }

    await workspaceService.getOwnedWorkspace(userId, notebook.workspaceId);
    return notebook;
  }

  async update(userId, notebookId, payload) {
    const notebook = await this.getOwnedNotebook(userId, notebookId);
    if (payload.title !== undefined) notebook.title = payload.title;
    if (payload.description !== undefined) notebook.description = payload.description;
    if (payload.position !== undefined) notebook.position = payload.position;
    await notebook.save();
    return notebook.toJSONView();
  }

  async archive(userId, notebookId) {
    const notebook = await this.getOwnedNotebook(userId, notebookId);
    notebook.status = "archived";
    await notebook.save();

    await Section.updateMany({ notebookId, status: "active" }, { $set: { status: "archived" } });
    const childPages = await Page.find({ notebookId, status: "active" }).select("_id");
    if (childPages.length > 0) {
      await Page.updateMany({ notebookId, status: "active" }, { $set: { status: "archived" } });
      for (const p of childPages) {
        deletePageIndex(p._id.toString()).catch(() => {});
      }
    }

    return notebook.toJSONView();
  }
}

export const notebookService = new NotebookService();
