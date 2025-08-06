"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Edit2, Calendar, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface Todo {
  id: string;
  text: string;
  completed: boolean;
  createdAt: Date;
  priority: 'low' | 'medium' | 'high';
}

interface TodoAppProps {
  walletAddress: string;
}

export default function TodoApp({ walletAddress }: TodoAppProps) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  const storageKey = `todos_${walletAddress}`;

  useEffect(() => {
    loadTodos();
  }, [walletAddress]);

  const loadTodos = () => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsedTodos = JSON.parse(saved).map((todo: any) => ({
          ...todo,
          createdAt: new Date(todo.createdAt)
        }));
        setTodos(parsedTodos);
      }
    } catch (error) {
      console.error('Error loading todos:', error);
    }
  };

  const saveTodos = (updatedTodos: Todo[]) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(updatedTodos));
      setTodos(updatedTodos);
    } catch (error) {
      console.error('Error saving todos:', error);
      toast.error('Failed to save todos');
    }
  };

  const addTodo = () => {
    if (!newTodo.trim()) return;

    const todo: Todo = {
      id: Date.now().toString(),
      text: newTodo.trim(),
      completed: false,
      createdAt: new Date(),
      priority
    };

    const updatedTodos = [todo, ...todos];
    saveTodos(updatedTodos);
    setNewTodo('');
    setPriority('medium');
    toast.success('Todo added successfully!');
  };

  const toggleTodo = (id: string) => {
    const updatedTodos = todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    saveTodos(updatedTodos);
    
    const todo = updatedTodos.find(t => t.id === id);
    if (todo?.completed) {
      toast.success('Todo completed! 🎉');
    }
  };

  const deleteTodo = (id: string) => {
    const updatedTodos = todos.filter(todo => todo.id !== id);
    saveTodos(updatedTodos);
    toast.success('Todo deleted');
  };

  const startEditing = (id: string, text: string) => {
    setEditingId(id);
    setEditText(text);
  };

  const saveEdit = () => {
    if (!editText.trim() || !editingId) return;

    const updatedTodos = todos.map(todo =>
      todo.id === editingId ? { ...todo, text: editText.trim() } : todo
    );
    saveTodos(updatedTodos);
    setEditingId(null);
    setEditText('');
    toast.success('Todo updated!');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const filteredTodos = todos.filter(todo => {
    switch (filter) {
      case 'active':
        return !todo.completed;
      case 'completed':
        return todo.completed;
      default:
        return true;
    }
  });

  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    active: todos.filter(t => !t.completed).length,
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'low': return 'bg-green-500/20 text-green-300 border-green-500/30';
      default: return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-300">Total Tasks</p>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </div>
            <Calendar className="w-8 h-8 text-blue-400" />
          </CardContent>
        </Card>
        
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-300">Completed</p>
              <p className="text-2xl font-bold text-white">{stats.completed}</p>
            </div>
            <CheckCircle2 className="w-8 h-8 text-green-400" />
          </CardContent>
        </Card>
        
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardContent className="flex items-center justify-between p-6">
            <div>
              <p className="text-sm text-gray-300">Active</p>
              <p className="text-2xl font-bold text-white">{stats.active}</p>
            </div>
            <Clock className="w-8 h-8 text-orange-400" />
          </CardContent>
        </Card>
      </div>

      {/* Add Todo Form */}
      <Card className="bg-white/10 backdrop-blur-lg border-white/20">
        <CardHeader>
          <CardTitle className="text-white">Add New Todo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Input
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              placeholder="What needs to be done?"
              onKeyDown={(e) => e.key === 'Enter' && addTodo()}
              className="flex-1 bg-white/10 border-white/20 text-white placeholder:text-gray-400 focus:border-purple-400"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
              className="px-3 py-2 bg-white/10 border border-white/20 rounded-md text-white focus:border-purple-400 focus:outline-none"
            >
              <option value="low" className="bg-gray-800">Low</option>
              <option value="medium" className="bg-gray-800">Medium</option>
              <option value="high" className="bg-gray-800">High</option>
            </select>
            <Button
              onClick={addTodo}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Todo
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2 justify-center">
        {(['all', 'active', 'completed'] as const).map((filterType) => (
          <Button
            key={filterType}
            onClick={() => setFilter(filterType)}
            variant={filter === filterType ? 'default' : 'outline'}
            className={filter === filterType 
              ? 'bg-gradient-to-r from-purple-600 to-pink-600' 
              : 'border-white/30 text-white hover:bg-white/10'
            }
          >
            {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
            {filterType === 'all' && ` (${stats.total})`}
            {filterType === 'active' && ` (${stats.active})`}
            {filterType === 'completed' && ` (${stats.completed})`}
          </Button>
        ))}
      </div>

      {/* Todos List */}
      <div className="space-y-3">
        {filteredTodos.length === 0 ? (
          <Card className="bg-white/10 backdrop-blur-lg border-white/20">
            <CardContent className="text-center py-12">
              <div className="text-6xl mb-4">📝</div>
              <p className="text-xl text-white mb-2">No todos yet!</p>
              <p className="text-gray-300">
                {filter === 'all' 
                  ? 'Add your first todo to get started.' 
                  : `No ${filter} todos found.`
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredTodos.map((todo) => (
            <Card
              key={todo.id}
              className={`bg-white/10 backdrop-blur-lg border-white/20 transition-all duration-200 hover:bg-white/15 ${
                todo.completed ? 'opacity-75' : ''
              }`}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={todo.completed}
                    onCheckedChange={() => toggleTodo(todo.id)}
                    className="border-white/30 data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                  />
                  
                  <div className="flex-1 min-w-0">
                    {editingId === todo.id ? (
                      <div className="flex gap-2">
                        <Input
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') saveEdit();
                            if (e.key === 'Escape') cancelEdit();
                          }}
                          className="bg-white/10 border-white/20 text-white"
                          autoFocus
                        />
                        <Button size="sm" onClick={saveEdit} className="bg-green-600 hover:bg-green-700">
                          Save
                        </Button>
                        <Button size="sm" variant="outline" onClick={cancelEdit} className="border-white/30 text-white">
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <>
                        <p className={`text-white ${todo.completed ? 'line-through opacity-60' : ''}`}>
                          {todo.text}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge className={getPriorityColor(todo.priority)}>
                            {todo.priority}
                          </Badge>
                          <span className="text-xs text-gray-400">
                            {todo.createdAt.toLocaleDateString()}
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  {editingId !== todo.id && (
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => startEditing(todo.id, todo.text)}
                        className="text-gray-400 hover:text-white hover:bg-white/10"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteTodo(todo.id)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-500/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}