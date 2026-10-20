import { mount } from '@vue/test-utils';

import TocList from '../../../src/components/TocList.vue';

import i18n from '../../../src/plugins/i18n';
import store from '../../../src/plugins/store';

const canvases = [1, 2, 3, 4, 5].map((n) => ({
	id: `https://example.org/canvas/${n}`,
	type: 'Canvas',
	label: { none: [String(n)] },
}));

const canvasRef = (n) => ({ id: `https://example.org/canvas/${n}`, type: 'Canvas' });

const manifest = {
	'@context': 'http://iiif.io/api/presentation/3/context.json',
	id: 'https://example.org/manifest',
	type: 'Manifest',
	label: { none: ['Test'] },
	items: canvases,
	structures: [
		{
			id: 'https://example.org/range/a',
			type: 'Range',
			label: { none: ['Article with plates'] },
			items: [canvasRef(1), canvasRef(2), canvasRef(5)],
		},
		{
			id: 'https://example.org/range/b',
			type: 'Range',
			label: { none: ['Other article'] },
			items: [canvasRef(3), canvasRef(4)],
		},
	],
};

describe('TocList', () => {
	const { vm } = mount(TocList, {
		global: {
			plugins: [
				i18n,
				[store, {
					options: { language: 'en', pages: [3] },
					manifest,
				}],
			],
		},
	});

	it('does not mark a discontinuous range as current for pages in its gap', () => {
		const [rangeA, rangeB] = vm.$store.manifest.structures;
		expect(vm.isCurrentPageInStructure(rangeA)).toBe(false);
		expect(vm.isCurrentPageInStructure(rangeB)).toBe(true);
	});

	it('marks a discontinuous range as current for all of its pages', () => {
		vm.$store.options.pages = [5];
		const [rangeA, rangeB] = vm.$store.manifest.structures;
		expect(vm.isCurrentPageInStructure(rangeA)).toBe(true);
		expect(vm.isCurrentPageInStructure(rangeB)).toBe(false);
	});
});
