import { Injectable } from '@common/decorators';

@Injectable()
export class Reflector {
  get<T = any>(metadataKey: string | symbol, target: Function | object): T | undefined {
    return Reflect.getMetadata(metadataKey, target);
  }

  getAll<T = any>(metadataKey: string | symbol, targets: (Function | object)[]): T[] {
    return targets.map(target => this.get<T>(metadataKey, target)).filter(Boolean) as T[];
  }

  getAllAndMerge<T = any>(metadataKey: string | symbol, targets: (Function | object)[]): T {
    const metadataCollection = this.getAll<T>(metadataKey, targets);
    return metadataCollection.reduce((a, b) => ({ ...a, ...b }), {} as T);
  }

  getAllAndOverride<T = any>(
    metadataKey: string | symbol,
    targets: (Function | object)[]
  ): T | undefined {
    for (const target of targets) {
      const metadata = this.get<T>(metadataKey, target);
      if (metadata !== undefined) {
        return metadata;
      }
    }
    return undefined;
  }
}
