import JSZip from 'jszip';
import type { Project, Volume, Chapter } from '../../types/global';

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

function stripHtml(html: string): string {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent ?? div.innerText ?? '';
}

export async function exportProject(projectId: number): Promise<Blob> {
  const project = await window.electronAPI.project.get(projectId);
  if (!project) throw new Error('Project not found');
  const volumes: Volume[] = await window.electronAPI.volume.listByProject(projectId);
  const chapters: Chapter[] = await window.electronAPI.chapter.listByProject(projectId);

  const zip = new JSZip();
  const manifest: ProjectManifest = {
    name: project.name,
    version: '1.0',
    exportedAt: new Date().toISOString(),
    totalVolumes: volumes.length,
    totalChapters: chapters.length,
    totalWords: project.total_words ?? 0,
    entries: [],
  };

  const safeName = (s: string): string => s.replace(/[\\/:*?"<>|]/g, '_');

  const sortedVolumes = [...volumes].sort((a, b) => a.sort_order - b.sort_order);

  for (const volume of sortedVolumes) {
    const volumeFolder = `volumes/${safeName(volume.title)}`;

    const volumeChapters = chapters
      .filter((ch) => ch.volume_id === volume.id)
      .sort((a, b) => a.sort_order - b.sort_order);

    for (const chapter of volumeChapters) {
      const filename = `${safeName(chapter.title)}.txt`;
      const filePath = `${volumeFolder}/${filename}`;

      const plainText = stripHtml(chapter.content ?? '');
      zip.file(filePath, plainText);

      manifest.entries.push({
        volumeTitle: volume.title,
        volumeOrder: volume.sort_order,
        chapterTitle: chapter.title,
        chapterOrder: chapter.sort_order,
        filename: filePath,
      });
    }

    if (volumeChapters.length === 0) {
      zip.folder(volumeFolder);
    }
  }

  zip.file('manifest.json', JSON.stringify(manifest, null, 2));

  const blob = await zip.generateAsync({ type: 'blob' });
  return blob;
}
