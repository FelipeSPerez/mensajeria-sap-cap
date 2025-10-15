import cds from "@sap/cds";

import { registerUser, loginUser, getCurrentUser } from "../services/auth_service.js";

export default class AuthClass extends cds.ApplicationService {
  init() {
    this.on("register", (req) => {
      return registerUser(req.data.user);
    });

    this.on("login", (req) => {
      return loginUser(req.data.user);
    });

    this.on("me", (req) => {
      return getCurrentUser(req.user.userId);
    });

    return super.init();
  }
}
