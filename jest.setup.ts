import "@testing-library/jest-dom";

// JSDOM does not implement scrollIntoView; stub it for components that call it.
Element.prototype.scrollIntoView = jest.fn();
