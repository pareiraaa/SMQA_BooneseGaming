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

  // Nyalakan aplikasi sekali sebelum semua test
  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    db = app.get(SqliteService); // untuk cek isi database
  });

  // Matikan aplikasi setelah semua test selesai
  afterAll(async () => {
    await app.close();
  });

  describe('a. Successful Purchase Workflow', () => {
    let gameId: number;
    const keyCode = `TEST-PURCHASE-${Date.now()}`; // key unik tiap run

    // Siapkan data: 1 game baru + 1 key AVAILABLE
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

    // Hapus data test supaya database bersih lagi
    afterAll(async () => {
      await db.run('DELETE FROM transactions WHERE game_id = ?', [gameId]);
      await db.run('DELETE FROM game_keys WHERE game_id = ?', [gameId]);
      await db.run('DELETE FROM games WHERE id = ?', [gameId]);
    });

    it('should return 201, include the activation key, and mark the key as SOLD', async () => {
      // Action
      const res = await request(app.getHttpServer())
        .post('/transactions/purchase')
        .send({ userId: REGULAR_USER_ID, gameId });

      // 1. Status code 201
      expect(res.status).toBe(201);

      // 2. Activation key ada di response (field-nya bernama "key")
      expect(res.body.key).toBeDefined();
      expect(res.body.key).toBe(keyCode);

      // 3. Status key di database berubah jadi SOLD
      const keyRow = await db.get<{ status: string }>(
        'SELECT status FROM game_keys WHERE key_code = ?',
        [res.body.key],
      );
      expect(keyRow?.status).toBe('SOLD');
    });
  });
});