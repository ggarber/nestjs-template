import { register, Counter } from 'prom-client';

export function Instrument(metricName: string) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    let counter: Counter<string> | undefined;

    descriptor.value = function (...args: any[]) {
      if (!counter) {
        const existing = register.getSingleMetric(metricName);
        if (existing instanceof Counter) {
          counter = existing;
        } else {
          counter = new Counter({
            name: metricName,
            help: `Instrumented counter for ${metricName}`,
            labelNames: ['result'],
          });
        }
      }

      try {
        const result = originalMethod.apply(this, args);

        if (result && result instanceof Promise) {
          return result
            .then((res) => {
              counter!.inc({ result: 'success' });
              return res;
            })
            .catch((err) => {
              counter!.inc({ result: 'failure' });
              throw err;
            });
        }

        counter.inc({ result: 'success' });
        return result;
      } catch (err) {
        counter!.inc({ result: 'failure' });
        throw err;
      }
    };

    return descriptor;
  };
}
