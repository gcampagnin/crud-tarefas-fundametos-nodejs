const routeParametersRegex = /:([a-zA-Z0-9_]+)/g;

export function buildRoutePath(path: string): RegExp {
  const pathWithParams = path.replace(routeParametersRegex, (_, paramName) => {
    return `(?<${paramName}>[a-zA-Z0-9\\-]+)`;
  });

  return new RegExp(`^${pathWithParams}(?<query>\\?(.*))?$`);
}
