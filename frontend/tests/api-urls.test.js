import assert from 'node:assert/strict';
import test from 'node:test';
import axios from 'axios';
import { normalizeApiUrl, resolveSocketUrl } from '../src/api/urls.js';

test('origin-only REST URL receives /api', () => {
    for (const url of ['https://example.com', 'https://example.com/', ' https://example.com/ ']) {
        assert.equal(normalizeApiUrl(url), 'https://example.com/api');
    }
});
test('explicit API and nested prefixes are preserved', () => {
    for (const url of ['https://example.com/api', 'https://example.com/v2/api', '/api', '/gateway/api']) {
        assert.equal(normalizeApiUrl(url + '/'), url);
    }
});
test('blank URL falls back to relative proxy', () => {
    assert.equal(normalizeApiUrl(undefined), '/api');
    assert.equal(normalizeApiUrl('  '), '/api');
});
test('axios combines actual registration route with normalized base', () => {
    const client = axios.create({ baseURL: normalizeApiUrl('https://example.com') });
    assert.equal(client.getUri({ url: '/auth/register' }), 'https://example.com/api/auth/register');
});
test('socket uses origin and does not receive REST path', () => {
    assert.equal(resolveSocketUrl(undefined, 'https://example.com/api'), 'https://example.com');
    assert.equal(resolveSocketUrl('https://socket.example.com', 'https://example.com/api'), 'https://socket.example.com');
    assert.equal(resolveSocketUrl(undefined, undefined, true), 'http://localhost:5000');
    assert.equal(resolveSocketUrl(undefined, '/api'), '');
});
