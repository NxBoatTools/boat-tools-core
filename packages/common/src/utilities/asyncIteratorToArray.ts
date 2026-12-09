export async function asyncIteratorToArray<T>(
  asyncIterator: AsyncIterableIterator<T>,
): Promise<Array<T>> {
  const results: Array<T> = [];

  for await (const i of asyncIterator) results.push(i);

  return results;
}
