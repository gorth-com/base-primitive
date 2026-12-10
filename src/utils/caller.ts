import { readResponseBody } from "@/utils/formatter";
import type { CallerOptions, ResponseType } from "@/utils/interface";
import { requireOkResponse, transport } from "@/utils/transport";

export async function caller<
  Data = unknown,
  Body = unknown,
  Query = Record<string, unknown>,
>({
  responseType = "json",
  ...options
}: CallerOptions<Body, Query> & {
  responseType?: ResponseType;
}): Promise<Data> {
  const response = await transport(options);
  await requireOkResponse(response);
  return (await readResponseBody(response, responseType)) as Data;
}
