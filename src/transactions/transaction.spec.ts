import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../app.module';
import { SqliteService } from '../database/sqlite.service';

describe('Transactions - POST /transactions/purchase', () => {
  let app: INestApplication<App>;
  let db: SqliteService;

  const REGULAR_USER_ID = 2; 

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    db = app.get(SqliteService);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('a. Successful Purchase Workflow', () => {
    let gameId: number;
    const keyCode = `TEST-PURCHASE-${Date.now()}`;

    beforeAll(async () => {
      const game = await db.run(
        'INSERT INTO games (name, description, price) VALUES (?, ?, ?)',
        ['Test Game - Purchase', 'Game for purchase test', 100000],
      );
      gameId = game.lastID;

      await db.run(
        'INSERT INTO game_keys (game_id, key_code, status) VALUES (?, ?, ?)',
        [gameId, keyCode, 'AVAILABLE'],
      );
    });

    afterAll(async () => {
      await db.run('DELETE FROM transactions WHERE game_id = ?', [gameId]);
      await db.run('DELETE FROM game_keys WHERE game_id = ?', [gameId]);
      await db.run('DELETE FROM games WHERE id = ?', [gameId]);
    });

    it('should return 201, include the activation key, and mark the key as SOLD', async () => {
      const res = await request(app.getHttpServer())
        .post('/transactions/purchase')
        .send({ userId: REGULAR_USER_ID, gameId });

      expect(res.status).toBe(201);

      expect(res.body.key).toBeDefined();
      expect(res.body.key).toBe(keyCode);

      const keyRow = await db.get<{ status: string }>(
        'SELECT status FROM game_keys WHERE key_code = ?',
        [res.body.key],
      );
      expect(keyRow?.status).toBe('SOLD');
    });
  });

  describe('b. Out of Stock Validation', () => {
    let gameId: number;

    beforeAll(async () => {
      const game = await db.run(
        'INSERT INTO games (name, description, price) VALUES (?, ?, ?)',
        ['Test Game - Out of Stock', 'Game with no available keys', 100000],
      );
      gameId = game.lastID;

      await db.run(
        'INSERT INTO game_keys (game_id, key_code, status) VALUES (?, ?, ?)',
        [gameId, `TEST-SOLDOUT-${Date.now()}`, 'SOLD'],
      );
    });

    afterAll(async () => {
      await db.run('DELETE FROM transactions WHERE game_id = ?', [gameId]);
      await db.run('DELETE FROM game_keys WHERE game_id = ?', [gameId]);
      await db.run('DELETE FROM games WHERE id = ?', [gameId]);
    });

    it('should return 400 and not create a new transaction record', async () => {
      const before = await db.get<{ count: number }>(
        'SELECT COUNT(*) as count FROM transactions',
      );

      const res = await request(app.getHttpServer())
        .post('/transactions/purchase')
        .send({ userId: REGULAR_USER_ID, gameId });

      expect(res.status).toBe(400);

      const after = await db.get<{ count: number }>(
        'SELECT COUNT(*) as count FROM transactions',
      );
      expect(after?.count).toBe(before?.count);
    });
  });

  describe('c. Not Found Game', () => {
    it('should return 404 when purchasing a game that does not exist', async () => {
      // Cari ID yang pasti tidak ada: ID terbesar + 1
      const maxRow = await db.get<{ maxId: number }>(
        'SELECT MAX(id) as maxId FROM games',
      );
      const nonExistentGameId = (maxRow?.maxId ?? 0) + 1;

      // Action
      const res = await request(app.getHttpServer())
        .post('/transactions/purchase')
        .send({ userId: REGULAR_USER_ID, gameId: nonExistentGameId });

      // Status code 404
      expect(res.status).toBe(404);
    });
  });
});