import { NextResponse } from 'next/server';
import { writeFile, mkdir, readFile, unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

export async function POST(request: Request) {
  try {
    const { html, title, sectionsCount, thumbnail } = await request.json();

    // Create presentations directory if it doesn't exist
    const presentationsDir = join(process.cwd(), 'public', 'presentations');
    if (!existsSync(presentationsDir)) {
      await mkdir(presentationsDir, { recursive: true });
    }

    // Generate unique ID
    const id = `presentation-${Date.now()}`;
    const filename = `${id}.html`;
    const filepath = join(presentationsDir, filename);

    // Save HTML file
    await writeFile(filepath, html, 'utf-8');

    // Save metadata
    const metadata = {
      id,
      title,
      sectionsCount,
      createdAt: new Date().toISOString(),
      path: `/presentations/${filename}`,
      thumbnail: thumbnail || '/images/presentation-default.svg',
    };

    const metadataPath = join(presentationsDir, `${id}.json`);
    await writeFile(metadataPath, JSON.stringify(metadata, null, 2), 'utf-8');

    // Update presentations list
    const listPath = join(presentationsDir, 'list.json');
    let presentations = [];

    if (existsSync(listPath)) {
      const listData = await readFile(listPath, 'utf-8');
      presentations = JSON.parse(listData);
    }

    presentations.unshift(metadata);
    await writeFile(listPath, JSON.stringify(presentations, null, 2), 'utf-8');

    return NextResponse.json({
      success: true,
      id,
      path: metadata.path,
      metadata
    });
  } catch (error) {
    console.error('Error saving presentation:', error);
    return NextResponse.json(
      { error: 'Failed to save presentation' },
      { status: 500 }
    );
  }
}

// GET endpoint to list all presentations
export async function GET() {
  try {
    const presentationsDir = join(process.cwd(), 'public', 'presentations');
    const listPath = join(presentationsDir, 'list.json');

    if (!existsSync(listPath)) {
      return NextResponse.json({ presentations: [] });
    }

    const listData = await readFile(listPath, 'utf-8');
    const presentations = JSON.parse(listData);

    return NextResponse.json({ presentations });
  } catch (error) {
    console.error('Error fetching presentations:', error);
    return NextResponse.json({ presentations: [] });
  }
}

// DELETE endpoint to delete a presentation
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing presentation ID' }, { status: 400 });
    }

    const presentationsDir = join(process.cwd(), 'public', 'presentations');

    // Delete HTML file
    const htmlPath = join(presentationsDir, `${id}.html`);
    if (existsSync(htmlPath)) {
      await unlink(htmlPath);
    }

    // Delete metadata file
    const metadataPath = join(presentationsDir, `${id}.json`);
    if (existsSync(metadataPath)) {
      await unlink(metadataPath);
    }

    // Update presentations list
    const listPath = join(presentationsDir, 'list.json');
    if (existsSync(listPath)) {
      const listData = await readFile(listPath, 'utf-8');
      let presentations = JSON.parse(listData);
      presentations = presentations.filter((p: { id: string }) => p.id !== id);
      await writeFile(listPath, JSON.stringify(presentations, null, 2), 'utf-8');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting presentation:', error);
    return NextResponse.json(
      { error: 'Failed to delete presentation' },
      { status: 500 }
    );
  }
}
