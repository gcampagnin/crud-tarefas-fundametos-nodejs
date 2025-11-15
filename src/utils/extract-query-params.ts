export type QueryParams = Record<string, string>;

export function extractQueryParams(query = ''): QueryParams {
  if (!query.startsWith('?')) {
    return {};
  }

  return query
    .slice(1)
    .split('&')
    .filter(Boolean)
    .reduce<QueryParams>((queryParams, param) => {
      const [key, value] = param.split('=');
      if (!key) {
        return queryParams;
      }

      queryParams[decodeURIComponent(key)] = decodeURIComponent(value ?? '');
      return queryParams;
    }, {});
}
