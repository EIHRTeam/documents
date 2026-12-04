export const routeStartEvent = "docs:route-start";

export function onRouterTransitionStart(url: string) {
  window.dispatchEvent(new CustomEvent(routeStartEvent, { detail: url }));
}
