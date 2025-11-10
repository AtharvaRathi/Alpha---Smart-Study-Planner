import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../components/ui/dialog';
import { BookOpen, Plus, Search, X, ExternalLink, Tag } from 'lucide-react';
import { notesApi, subjectsApi } from '../lib/api';
import toast from 'react-hot-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface Resource {
  label: string;
  url: string;
}

export const Notes: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTag, setFilterTag] = useState<string>('all');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [tags, setTags] = useState('');
  const [resources, setResources] = useState<Resource[]>([]);
  const [newResourceLabel, setNewResourceLabel] = useState('');
  const [newResourceUrl, setNewResourceUrl] = useState('');
  const queryClient = useQueryClient();

  const { data: notesData, isLoading } = useQuery({
    queryKey: ['notes'],
    queryFn: async () => {
      const response = await notesApi.getAll();
      return response.data.notes || [];
    },
  });

  const { data: subjectsData } = useQuery({
    queryKey: ['notes-subjects'],
    queryFn: async () => {
      const response = await subjectsApi.getAll();
      return response.data.subjects || [];
    },
  });

  const createNote = useMutation({
    mutationFn: async (data: any) => {
      return await notesApi.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      toast.success('Note created successfully!');
      setOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to create note');
    },
  });

  const updateNote = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await notesApi.update(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      toast.success('Note updated successfully!');
      setEditDialogOpen(false);
      setSelectedNote(null);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update note');
    },
  });

  const deleteNote = useMutation({
    mutationFn: async (id: string) => {
      return await notesApi.delete(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      toast.success('Note deleted successfully!');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to delete note');
    },
  });

  const resetForm = () => {
    setTitle('');
    setContent('');
    setSubjectId('');
    setTags('');
    setResources([]);
    setNewResourceLabel('');
    setNewResourceUrl('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!content.trim()) {
      toast.error('Content is required');
      return;
    }

    createNote.mutate({
      title,
      content,
      subjectId: subjectId || undefined,
      tags: tags ? tags.split(',').map((t) => t.trim()).filter(Boolean) : undefined,
      resources: resources.length > 0 ? resources : undefined,
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedNote || !title.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!content.trim()) {
      toast.error('Content is required');
      return;
    }

    updateNote.mutate({
      id: selectedNote._id || selectedNote.id || '',
      data: {
        title,
        content,
        subjectId: subjectId || undefined,
        tags: tags ? tags.split(',').map((t) => t.trim()).filter(Boolean) : undefined,
        resources: resources.length > 0 ? resources : undefined,
      },
    });
  };

  const handleNoteEdit = (note: any) => {
    setSelectedNote(note);
    setTitle(note.title);
    setContent(note.content || '');
    setSubjectId(note.subjectId || '');
    setTags(note.tags?.join(', ') || '');
    setResources(note.resources || []);
    setEditDialogOpen(true);
  };

  const addResource = () => {
    if (newResourceLabel.trim() && newResourceUrl.trim()) {
      setResources([...resources, { label: newResourceLabel, url: newResourceUrl }]);
      setNewResourceLabel('');
      setNewResourceUrl('');
    }
  };

  const removeResource = (index: number) => {
    setResources(resources.filter((_, i) => i !== index));
  };

  // Get all unique tags
  const allTags = useMemo(() => {
    if (!notesData) return [];
    const tagSet = new Set<string>();
    notesData.forEach((note: any) => {
      note.tags?.forEach((tag: string) => tagSet.add(tag));
    });
    return Array.from(tagSet).sort();
  }, [notesData]);

  // Filter notes
  const filteredNotes = useMemo(() => {
    if (!notesData) return [];

    return notesData.filter((note: any) => {
      const matchesSearch =
        !searchQuery ||
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.tags?.some((tag: string) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesTag = filterTag === 'all' || note.tags?.includes(filterTag);

      return matchesSearch && matchesTag;
    });
  }, [notesData, searchQuery, filterTag]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notes</h1>
          <p className="text-muted-foreground">
            Keep track of your study notes
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Note
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>Create New Note</DialogTitle>
                <DialogDescription>
                  Add a new note to your study collection
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter note title"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="content">Content * (Markdown supported)</Label>
                  <textarea
                    id="content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Enter note content. You can use Markdown formatting..."
                    required
                    rows={12}
                    className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono"
                  />
                  <p className="text-xs text-muted-foreground">
                    Supports Markdown: **bold**, *italic*, `code`, # headings, - lists, [links](url)
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="subject">Subject</Label>
                    <select
                      id="subject"
                      value={subjectId}
                      onChange={(e) => setSubjectId(e.target.value)}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option value="">None</option>
                      {subjectsData?.map((subject: any) => (
                        <option key={subject._id || subject.id} value={subject._id || subject.id}>
                          {subject.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="tags">Tags (comma-separated)</Label>
                    <Input
                      id="tags"
                      value={tags}
                      onChange={(e) => setTags(e.target.value)}
                      placeholder="e.g., formulas, concepts, review"
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>Resources / Links</Label>
                  <div className="space-y-2">
                    {resources.map((resource, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded">
                        <ExternalLink className="h-4 w-4 text-muted-foreground" />
                        <a
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-sm text-primary hover:underline"
                        >
                          {resource.label}
                        </a>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeResource(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                    <div className="flex gap-2">
                      <Input
                        placeholder="Resource label"
                        value={newResourceLabel}
                        onChange={(e) => setNewResourceLabel(e.target.value)}
                        className="flex-1"
                      />
                      <Input
                        type="url"
                        placeholder="https://..."
                        value={newResourceUrl}
                        onChange={(e) => setNewResourceUrl(e.target.value)}
                        className="flex-1"
                      />
                      <Button type="button" onClick={addResource} variant="outline">
                        Add
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createNote.isPending}>
                  {createNote.isPending ? 'Creating...' : 'Create Note'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={filterTag}
                onChange={(e) => setFilterTag(e.target.value)}
                className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="all">All Tags</option>
                {allTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
              {(searchQuery || filterTag !== 'all') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery('');
                    setFilterTag('all');
                  }}
                >
                  <X className="h-4 w-4 mr-1" />
                  Clear
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes Grid */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            My Notes
          </CardTitle>
          <CardDescription>
            All your study notes
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <p className="text-muted-foreground">Loading notes...</p>
            </div>
          ) : filteredNotes && filteredNotes.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredNotes.map((note: any) => {
                const subject = subjectsData?.find(
                  (s: any) => s._id === note.subjectId || s.id === note.subjectId
                );
                return (
                  <div
                    key={note._id || note.id}
                    className="p-4 border rounded-lg hover:bg-accent transition-colors cursor-pointer"
                    onClick={() => handleNoteEdit(note)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium">{note.title}</h3>
                      {subject && (
                        <div
                          className="w-3 h-3 rounded-full ml-2"
                          style={{ backgroundColor: subject.color || '#3B82F6' }}
                        />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-3">
                      {note.content}
                    </p>
                    {note.tags && note.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {note.tags.map((tag: string, idx: number) => (
                          <span
                            key={idx}
                            className="text-xs px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded flex items-center gap-1"
                          >
                            <Tag className="h-3 w-3" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                    {note.resources && note.resources.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {note.resources.map((resource: Resource, idx: number) => (
                          <a
                            key={idx}
                            href={resource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="text-xs px-1.5 py-0.5 bg-green-100 text-green-800 rounded flex items-center gap-1 hover:bg-green-200"
                          >
                            <ExternalLink className="h-3 w-3" />
                            {resource.label}
                          </a>
                        ))}
                      </div>
                    )}
                    {note.createdAt && (
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(note.createdAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 text-muted-foreground">
              {searchQuery || filterTag !== 'all'
                ? 'No notes match your filters'
                : 'No notes yet. Create your first note to get started!'}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Note Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleEditSubmit}>
            <DialogHeader>
              <DialogTitle>Edit Note</DialogTitle>
              <DialogDescription>
                Update note details
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-title">Title *</Label>
                <Input
                  id="edit-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-content">Content * (Markdown supported)</Label>
                <textarea
                  id="edit-content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  rows={12}
                  className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-subject">Subject</Label>
                  <select
                    id="edit-subject"
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">None</option>
                    {subjectsData?.map((subject: any) => (
                      <option key={subject._id || subject.id} value={subject._id || subject.id}>
                        {subject.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-tags">Tags (comma-separated)</Label>
                  <Input
                    id="edit-tags"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="e.g., formulas, concepts, review"
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label>Resources / Links</Label>
                <div className="space-y-2">
                  {resources.map((resource, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded">
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 text-sm text-primary hover:underline"
                      >
                        {resource.label}
                      </a>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeResource(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <Input
                      placeholder="Resource label"
                      value={newResourceLabel}
                      onChange={(e) => setNewResourceLabel(e.target.value)}
                      className="flex-1"
                    />
                    <Input
                      type="url"
                      placeholder="https://..."
                      value={newResourceUrl}
                      onChange={(e) => setNewResourceUrl(e.target.value)}
                      className="flex-1"
                    />
                    <Button type="button" onClick={addResource} variant="outline">
                      Add
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  if (selectedNote && confirm('Are you sure you want to delete this note?')) {
                    deleteNote.mutate(selectedNote._id || selectedNote.id || '');
                    setEditDialogOpen(false);
                  }
                }}
              >
                Delete
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditDialogOpen(false);
                  setSelectedNote(null);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateNote.isPending}>
                {updateNote.isPending ? 'Saving...' : 'Save Changes'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
