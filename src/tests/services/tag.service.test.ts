import prismaMock from '../prisma-mock';
import getTags from '../../app/routes/tag/tag.service';

describe('TagService', () => {
  describe('getTags', () => {
    test('should return a list of tag names', async () => {
      // @ts-ignore
      prismaMock.tag.findMany.mockResolvedValue([{ name: 'dragons' }, { name: 'training' }]);

      await expect(getTags()).resolves.toEqual(['dragons', 'training']);
    });

    test('should also look at the logged-in user\'s own tags', async () => {
      // @ts-ignore
      prismaMock.tag.findMany.mockResolvedValue([]);

      await getTags(123);

      const where = (prismaMock.tag.findMany.mock.calls[0][0] as any).where;
      expect(where.articles.some.author.OR).toEqual([{ demo: true }, { id: { equals: 123 } }]);
    });
  });
});
