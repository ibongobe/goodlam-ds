import { createGetUrl } from "fumadocs-core/source";

export const appName = "Goodlam DS";
export const docsRoute = "/docs";
export const docsImageRoute = "/og/docs";

// GitHub repo is planned as ibongobe/goodlam-ds (approved name). Not created in 0.2.
export const gitConfig = {
  user: "ibongobe",
  repo: "goodlam-ds",
  branch: "master",
};

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, "image.png"];

  return { segments, url: getImageUrl(segments, page.locale) };
}
