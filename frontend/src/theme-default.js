export function getDefaultTheme() {
  const savedTheme = localStorage.getItem("localsupport-theme");

  if (savedTheme === "light" || savedTheme === "dark") {
    return savedTheme;
  }

  return "dark";
}
