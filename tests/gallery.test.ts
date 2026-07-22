import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import assetManifest from '@/content/assets-manifest.json';
import { galleryItems } from '@/content/gallery';
import generationManifest from '../data/generation-manifest.json';
import { emptyFilters, filterGallery } from '@/lib/gallery';
import { assemblePrompt, getPromptGuidance } from '@/lib/prompt';
import type { ComposerDraft } from '@/types/gallery';

describe('asset coverage', () => {
  it('keeps gallery, asset, and generation manifests in sync', () => {
    const galleryIds = galleryItems.map((item) => item.id).sort();
    const assetIds = Object.keys(assetManifest.assets).sort();
    const generationIds = generationManifest.requests.map((request) => request.id).sort();
    expect(galleryIds).toHaveLength(100);
    expect(assetIds).toEqual(galleryIds);
    expect(generationIds).toEqual(galleryIds);
  });

  it('keeps displayed prompts aligned with generation requests', () => {
    const generationPrompts = new Map(generationManifest.requests.map((request) => [request.id, request.prompt]));
    for (const item of galleryItems) {
      expect(generationPrompts.get(item.id), item.id).toBe(item.prompt);
    }
  });

  it('points every asset manifest entry to a committed file', () => {
    for (const asset of Object.values(assetManifest.assets)) {
      expect(existsSync(path.resolve('public', asset.src)), asset.src).toBe(true);
    }
  });
});

describe('gallery filtering', () => {
  it('combines query and structured filters', () => {
    const result = filterGallery(galleryItems, { ...emptyFilters, query: 'lighthouse keeper', focalLength: '24mm' });
    expect(result.map((item) => item.id)).toEqual(['coast-24']);
  });

  it('returns all records for empty filters', () => {
    expect(filterGallery(galleryItems, emptyFilters)).toHaveLength(galleryItems.length);
  });
});

describe('prompt assembly and guidance', () => {
  const draft: ComposerDraft = {
    title: 'Test',
    negativePrompt: '',
    parts: [
      { type: 'subject', text: 'a red bicycle', explanation: '' },
      { type: 'lighting', text: 'soft window light', explanation: '' },
    ],
  };

  it('joins only populated prompt parts', () => {
    expect(assemblePrompt([...draft.parts, { type: 'mood', text: ' ', explanation: '' }])).toBe('a red bicycle, soft window light');
  });

  it('suggests missing composition transparently', () => {
    expect(getPromptGuidance(draft).join(' ')).toContain('composition');
  });
});
