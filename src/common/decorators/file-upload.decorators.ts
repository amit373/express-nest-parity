import 'reflect-metadata';

export const UPLOADED_FILE_METADATA_KEY = Symbol('uploaded_file');
export const UPLOADED_FILES_METADATA_KEY = Symbol('uploaded_files');

export function UploadedFile(): ParameterDecorator {
  return function (target: any, propertyKey: string | symbol | undefined, parameterIndex: number) {
    if (propertyKey === undefined) return;

    const existingParams: Map<number, string> =
      Reflect.getMetadata(UPLOADED_FILE_METADATA_KEY, target.constructor, propertyKey) || new Map();

    existingParams.set(parameterIndex, 'file');
    Reflect.defineMetadata(
      UPLOADED_FILE_METADATA_KEY,
      existingParams,
      target.constructor,
      propertyKey
    );
  };
}

export function UploadedFiles(): ParameterDecorator {
  return function (target: any, propertyKey: string | symbol | undefined, parameterIndex: number) {
    if (propertyKey === undefined) return;

    const existingParams: Map<number, string> =
      Reflect.getMetadata(UPLOADED_FILES_METADATA_KEY, target.constructor, propertyKey) ||
      new Map();

    existingParams.set(parameterIndex, 'files');
    Reflect.defineMetadata(
      UPLOADED_FILES_METADATA_KEY,
      existingParams,
      target.constructor,
      propertyKey
    );
  };
}
