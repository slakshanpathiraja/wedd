type SearchParams = { [key: string]: string | string[] | undefined };

/** The guest's code in a link: ?ic=, ?code= or ?invite=. */
export function inviteCodeFrom(params: SearchParams): string | undefined {
  const raw = params.ic || params.code || params.invite;
  return (Array.isArray(raw) ? raw[0] : raw)?.trim() || undefined;
}
