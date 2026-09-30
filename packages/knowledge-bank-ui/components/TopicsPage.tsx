import React, { useState, useEffect } from "react";
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@spineworkspace/design-system";
import { getTopics, saveTopic, deleteTopic } from "../services/api";
import type { Topic, Cadence } from "../types";

const TopicForm: React.FC<{
  onSave: () => void;
  editingTopic: Topic | null;
  setEditingTopic: (topic: Topic | null) => void;
}> = ({ onSave, editingTopic, setEditingTopic }) => {
  const [name, setName] = useState("");
  const [cadence, setCadence] = useState<Cadence>("weekly");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (editingTopic) {
      setName(editingTopic.name);
      setCadence(editingTopic.cadence);
    } else {
      setName("");
      setCadence("weekly");
    }
  }, [editingTopic]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    setIsSaving(true);
    const topicToSave = {
      id: editingTopic?.id,
      name,
      cadence,
    };
    await saveTopic(topicToSave);
    setIsSaving(false);
    setEditingTopic(null);
    onSave();
  };

  return (
    <div className="bg-card text-card-foreground p-6 rounded-lg border border-border shadow-sm">
      <h2 className="text-xl font-bold text-foreground mb-4">
        {editingTopic ? "Edit Topic" : "Create New Topic"}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="topic-name">Topic Name</Label>
          <Input
            id="topic-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., 'frontend-updates'"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="topic-cadence">Sync Cadence</Label>
          <Select value={cadence} onValueChange={(value) => setCadence(value as Cadence)}>
            <SelectTrigger id="topic-cadence" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="biweekly">Bi-weekly</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex justify-end space-x-3 pt-2">
          {editingTopic && (
            <Button type="button" variant="outline" onClick={() => setEditingTopic(null)}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Saving..." : editingTopic ? "Save Changes" : "Create Topic"}
          </Button>
        </div>
      </form>
    </div>
  );
};

const TopicsPage: React.FC = () => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);

  const fetchTopics = async () => {
    setLoading(true);
    const data = await getTopics();
    setTopics(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchTopics();
  }, []);

  const handleDelete = async (topicId: string) => {
    if (window.confirm("Are you sure you want to delete this topic?")) {
      await deleteTopic(topicId);
      fetchTopics();
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-foreground mb-6">Topic Configuration</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-bold text-foreground mb-4">Existing Topics</h2>
          <div className="bg-card shadow-sm rounded-lg border border-border overflow-hidden">
            {loading ? (
              <div className="p-6 text-center text-muted-foreground">Loading topics...</div>
            ) : (
              <ul className="divide-y divide-border">
                {topics.map((topic) => (
                  <li key={topic.id} className="p-4 flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-foreground">{topic.name}</p>
                      <p className="text-sm text-muted-foreground capitalize">
                        {topic.cadence} Sync
                      </p>
                    </div>
                    <div className="space-x-2">
                      <button
                        onClick={() => setEditingTopic(topic)}
                        className="text-primary hover:text-primary/80 text-sm font-medium transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(topic.id)}
                        className="text-destructive hover:text-destructive/80 text-sm font-medium transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div>
          <TopicForm
            onSave={fetchTopics}
            editingTopic={editingTopic}
            setEditingTopic={setEditingTopic}
          />
        </div>
      </div>
    </div>
  );
};

export default TopicsPage;
