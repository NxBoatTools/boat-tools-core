import { TargetMap } from './TargetMap';

export function createTargetConfig(targetsMap?: Array<TargetMap>) {
  return targetsMap === undefined
    ? {}
    : Object.fromEntries(
        targetsMap
          .map((tm) => tm.name)
          .map((key, index) => [
            key,
            targetsMap.map((tm) => {
              const tmConfigurations = tm.configurations ?? {};
              const configurations: Record<
                string,
                { commands: Array<{ command: string }> }
              > = {};

              Object.keys(tmConfigurations).forEach((config) => {
                configurations[config] = {
                  commands: [
                    { command: `echo '${tmConfigurations[config].echo}'` },
                  ],
                };
              });

              return {
                executor: '@nrwl/workspace:run-commands',
                options: {
                  commands: [{ command: `echo '${tm.echo}'` }],
                },
                configurations: configurations,
              };
            })[index],
          ]),
      );
}
