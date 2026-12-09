import { ExecutorContext } from '@nrwl/devkit';
import { TargetSummary } from './TargetSummary';

async function* promiseToAsyncIterator<T extends { success: boolean }>(
  v: Promise<T>,
): AsyncIterableIterator<T> {
  yield await v;
}

export function createFakeExecutor() {
  return (
    summary: TargetSummary,
    options: { [k: string]: unknown },
    context: ExecutorContext,
  ) => {
    console.log(
      `running mocked '${summary.target}' executor for project '${summary.project}' and configuration '${summary.configuration}'`,
      { options, context },
    );

    const asyncIterable = promiseToAsyncIterator(
      Promise.resolve({ success: summary.target !== 'fail' }),
    );

    return Promise.resolve(asyncIterable);
  };
}
