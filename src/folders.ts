import joplin from 'api';

export interface NotebookFolder {
	id: string;
	title: string;
	parent_id: string;
}

interface FoldersPage {
	items: NotebookFolder[];
	has_more: boolean;
}

export async function getAllNotebooks(): Promise<NotebookFolder[]> {
	const folders: NotebookFolder[] = [];
	let page = 1;

	while (true) {
		const result = await joplin.data.get(['folders'], {
			page,
			fields: ['id', 'title', 'parent_id'],
			limit: 100,
		}) as FoldersPage;

		folders.push(...(result.items ?? []));
		if (!result.has_more) {
			break;
		}
		page += 1;
	}

	return folders;
}

export function notebookOptions(folders: NotebookFolder[]): Record<string, string> {
	const byParent = new Map<string, NotebookFolder[]>();

	for (const folder of folders) {
		const parentId = folder.parent_id || '';
		const siblings = byParent.get(parentId) ?? [];
		siblings.push(folder);
		byParent.set(parentId, siblings);
	}

	for (const siblings of byParent.values()) {
		siblings.sort((a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }));
	}

	const options: Record<string, string> = {};

	const visit = (parentId: string, depth: number) => {
		const children = byParent.get(parentId) ?? [];
		for (const child of children) {
			const indent = depth > 0 ? `${'— '.repeat(depth)}` : '';
			options[child.id] = `${indent}${child.title}`;
			visit(child.id, depth + 1);
		}
	};

	visit('', 0);

	// Include any folders that were not reached from the root (orphans).
	for (const folder of folders) {
		if (!(folder.id in options)) {
			options[folder.id] = folder.title;
		}
	}

	return options;
}
