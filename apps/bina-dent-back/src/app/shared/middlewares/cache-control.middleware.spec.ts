import { CacheControlMiddleware } from './cache-control.middleware';

describe('CacheControlMiddleware', () => {
  it('should be defined', () => {
    expect(new CacheControlMiddleware()).toBeDefined();
  });
});
