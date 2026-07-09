import JSZip from 'jszip';
import i18n from '../../i18n';

interface ImportedChapter {
  title: string;
  content: string;
}

interface ImportedVolume {
  title: string;
  chapters: ImportedChapter[];
}

export interface ImportResult {
  name: string;
  volumes: ImportedVolume[];
}

interface ManifestEntry {
  volumeTitle: string;
  volumeOrder: number;
  chapterTitle: string;
  chapterOrder: number;
  filename: string;
}

interface ProjectManifest {
  name: string;
  version: string;
  exportedAt: string;
  totalVolumes: number;
  totalChapters: number;
  totalWords: number;
  entries: ManifestEntry[];
}

export async function importProject(zipData: ArrayBuffer): Promise<ImportResult> {
  const zip = await JSZip.loadAsync(zipData);

  const manifestFile = zip.file('manifest.json');

  if (!manifestFile) {
    throw new Error(i18n.t('import.invalidMissingManifest'));
  }

  let manifest: ProjectManifest;

  try {
    const manifestText = await manifestFile.async('text');
    manifest = JSON.parse(manifestText) as ProjectManifest;
  } catch {
    throw new Error(i18n.t('import.invalidManifestFormat'));
  }

  if (!manifest.name || !Array.isArray(manifest.entries)) {
    throw new Error(i18n.t('import.invalidManifestContent'));
  }

  const volumeMap = new Map<string, ImportedVolume>();

  for (const entry of manifest.entries) {
    if (!volumeMap.has(entry.volumeTitle)) {
      volumeMap.set(entry.volumeTitle, {
        title: entry.volumeTitle,
        chapters: [],
      });
    }

    const file = zip.file(entry.filename);

    // 路径遍历防护：拒绝含 ".." 的路径
    if (entry.filename.includes('..')) {
      continue;
    }

    let content = '';

    if (file) {
      content = await file.async('text');
    }

    volumeMap.get(entry.volumeTitle)!.chapters.push({
      title: entry.chapterTitle,
      content,
    });
  }

  const volumes: ImportedVolume[] = manifest.entries
    .filter((entry, index, self) => self.findIndex((e) => e.volumeTitle === entry.volumeTitle) === index)
    .sort((a, b) => a.volumeOrder - b.volumeOrder)
    .map((entry) => {
      const vol = volumeMap.get(entry.volumeTitle)!;
      vol.chapters.sort((a, b) => {
        const aEntry = manifest.entries.find((e) => e.chapterTitle === a.title);
        const bEntry = manifest.entries.find((e) => e.chapterTitle === b.title);
        return (aEntry?.chapterOrder ?? 0) - (bEntry?.chapterOrder ?? 0);
      });
      return vol;
    });

  return {
    name: manifest.name,
    volumes,
  };
}
