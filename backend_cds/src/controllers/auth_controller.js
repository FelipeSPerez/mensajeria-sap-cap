import cds from "@sap/cds";
import { loginUser } from "../services/auth_service.js";

export default class AuthClass extends cds.ApplicationService {
  init() {
    this.on("login", async (req) => {
      try {
        const { email, alias } = req.data;
        const result = await loginUser(email, alias);
        return JSON.stringify(result);
      } catch (error) {
        console.error('❌ Error en login controller:', error.message);
        req.error(401, error.message);
      }
    });

    return super.init();
  }
}
