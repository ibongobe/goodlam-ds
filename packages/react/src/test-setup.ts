import "@testing-library/jest-dom/vitest";

// jsdom has no Web Animations API; RAC SelectionIndicator (Tabs) reads getAnimations().
if (!Element.prototype.getAnimations) {
  Element.prototype.getAnimations = () => [];
}
