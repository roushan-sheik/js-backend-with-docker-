// src/routes/cms/footer.routes.js

import express from "express";
import {
  createForEmploye,
  createLegal,
  createQuickLink,
  createSpeechceu,
  deleteForEmployee,
  deleteLegal,
  deleteLink,
  deleteQuickLink,
  getAllForEmploye,
  getAllLegal,
  getAllQuickLinks,
  getFooterData,
  getSpeechceu,
  updateQuickLink,
  updateSpeechceu,
} from "../../../controllers/cms/footer/footer.controller.js";

const footerRouters = express.Router();

// ==== Speechceu ====
footerRouters.post("/speechceu/create", createSpeechceu);
footerRouters.get("/speechceu/all", getSpeechceu);
footerRouters.put("/speechceu/update", updateSpeechceu);

// ==== QuickLink ====
footerRouters.post("/quicklink/create", createQuickLink);
footerRouters.get("/quicklink/all", getAllQuickLinks);
footerRouters.put("/quicklink/update/:id", updateQuickLink);
footerRouters.delete("/quicklink/delete/:id", deleteQuickLink);

// ==== ForEmploye ====
footerRouters.post("/foremploye/create", createForEmploye);
footerRouters.get("/foremploye/all", getAllForEmploye);
footerRouters.delete("/foremploye/delete/:id", deleteForEmployee);

// ==== Legal ====
footerRouters.post("/legal/create", createLegal);
footerRouters.get("/legal/all", getAllLegal);
footerRouters.delete("/legal/delete/:id", deleteLegal);

// ==== Link (single link delete) ====
footerRouters.delete("/link/delete/:id", deleteLink);
footerRouters.get("/all", getFooterData);

export default footerRouters;
