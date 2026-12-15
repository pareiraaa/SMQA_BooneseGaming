import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = 'http://localhost:3030';

export const options = {
  // 2a. Load stages
  stages: [
    { duration: '15s', target: 50 }, 
    { duration: '30s', target: 50 }, 
    { duration: '15s', target: 0 },  
  ],

  // 2b. Thresholds
  thresholds: {
    http_req_duration: ['p(95)<250'], 
    http_req_failed: ['rate<0.02'],   
  },
};

// 2c. Test scenario for all VU's
export default function () {
  const res = http.get(`${BASE_URL}/games`);

  check(res, {
    'status is 200': (r) => r.status === 200,
  });

  sleep(0.5);
}