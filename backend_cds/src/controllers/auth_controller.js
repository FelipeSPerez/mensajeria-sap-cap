import cds from "@sap/cds";
import { handle } from "../errors.js";
import { login } from "../services/auth_service.js";

export default class AuthService extends cds.ApplicationService {
  init() {
    this.on("login", (req) =>
      handle(req, "login", async () => {
        const { email, alias } = req.data;
        if (!email || !alias) return req.reject(400, "Faltan correo o alias");
        return JSON.stringify(await login(email, alias));
      })
    );
    return super.init();
  }
}
