import { version } from "../../../package.json";

export const GET = () => Response.json({ version });
