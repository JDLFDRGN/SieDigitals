import { json } from "../../_lib/util.js";

// The middleware already checked the login; reaching here means "yes".
export const onRequestGet = () => json({ ok: true });
