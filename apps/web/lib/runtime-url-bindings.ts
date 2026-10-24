/** Edge-safe compiled URL authority for the canonical browser app. */
import { compiledUrlBinding } from "@spineworkspace/config/runtime-url-binding";
export const WEB_APP_ORIGIN = compiledUrlBinding("WEB_APP_URL", compiledUrlBinding("NEXT_PUBLIC_WEB_URL", "https://app.spineworkspace.com"));
