// Site-wide values (Jekyll's _config.yml: title, description, url).
export const site = {
  title: "Coding 4 Conservation",
  description: "Coding 4 Conservation",
  url: "https://coding4conservation.org",
};

// Jekyll's page.url for a built page: "/" for the home page, "/mentors" for mentors.html, "/404.html" for the 404 page.
export function pageUrl(pathname) {
  if (pathname === "/404.html" || pathname === "/404") return "/404.html";
  const p = pathname.replace(/\.html$/, "").replace(/\/$/, "");
  return p === "" || p === "/index" ? "/" : p;
}
