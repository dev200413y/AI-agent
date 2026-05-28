export function badRequest(response, error) {
  return response.status(400).json({ error });
}

export function notFound(response, error) {
  return response.status(404).json({ error });
}
