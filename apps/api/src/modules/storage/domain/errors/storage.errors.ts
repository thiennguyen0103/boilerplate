export class StorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class InvalidStorageKeyError extends StorageError {
  constructor(key: string) {
    super(`Invalid storage object key: ${key}`);
  }
}

export class StorageObjectNotFoundError extends StorageError {
  constructor(key: string) {
    super(`Storage object not found: ${key}`);
  }
}

export class StorageObjectTooLargeError extends StorageError {
  constructor(size: number, maxBytes: number) {
    super(
      `Storage object size ${size} exceeds the configured limit of ${maxBytes} bytes`,
    );
  }
}

export class UnsupportedStorageOperationError extends StorageError {
  constructor(operation: string, provider: string) {
    super(
      `Storage operation "${operation}" is not supported by the ${provider} provider`,
    );
  }
}
