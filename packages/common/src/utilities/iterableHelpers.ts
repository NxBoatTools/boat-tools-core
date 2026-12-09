export async function* promiseToAsyncIterator<T extends { success: boolean }>(
  v: Promise<T>,
): AsyncIterableIterator<T> {
  yield await v;
}
