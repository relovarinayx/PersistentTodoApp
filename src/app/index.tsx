
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Task data structure
interface Task {
  id: string;
  title: string;
  completed: boolean;
}

// Storage key
const STORAGE_KEY = 'MY_TODO_TASKS';

export default function HomeScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskInput, setTaskInput] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const filteredTasks = tasks.filter((task) => {
  if (filter === 'pending') return !task.completed;
  if (filter === 'completed') return task.completed;
  return true;
});

  // READ: Load saved tasks when the screen first opens
  useEffect(() => {
    const loadTasks = async () => {
      try {
        const savedTasks = await AsyncStorage.getItem(STORAGE_KEY);

        if (savedTasks !== null) {
          const parsedTasks: Task[] = JSON.parse(savedTasks);
          setTasks(parsedTasks);
        }
      } catch (error) {
        console.error('Error loading tasks:', error);
        Alert.alert('Error', 'Unable to load saved tasks.');
      } finally {
        setLoading(false);
      }
    };

    loadTasks();
  }, []);

  // Save tasks to AsyncStorage and update the UI
  const saveTasks = async (updatedTasks: Task[]) => {
    try {
      await AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedTasks)
      );

      setTasks(updatedTasks);
    } catch (error) {
      console.error('Error saving tasks:', error);
      Alert.alert('Error', 'Unable to save tasks.');
    }
  };

  // CREATE: Add a new task
  const addTask = async () => {
  const trimmedInput = taskInput.trim();

  if (!trimmedInput) {
    Alert.alert('Empty Task', 'Please enter a task first.');
    return;
  }

  const isDuplicate = tasks.some(
    (task) => task.title.toLowerCase() === trimmedInput.toLowerCase()
  );

  if (isDuplicate) {
    Alert.alert('Duplicate Task', 'This task already exists.');
    return;
  }

  const newTask: Task = {
    id: Date.now().toString(),
    title: trimmedInput,
    completed: false,
  };

  await saveTasks([...tasks, newTask]);
  setTaskInput('');
};
  // UPDATE: Edit an existing task
  // UPDATE: Edit an existing task
const updateTask = async () => {
  const trimmedInput = taskInput.trim();

  if (!trimmedInput) {
    Alert.alert('Empty Task', 'Please enter a task.');
    return;
  }

  const isDuplicate = tasks.some(
    (task) =>
      task.id !== editingId &&
      task.title.toLowerCase() === trimmedInput.toLowerCase()
  );

  if (isDuplicate) {
    Alert.alert('Duplicate Task', 'This task already exists.');
    return;
  }

  const updatedTasks = tasks.map((task) =>
    task.id === editingId
      ? { ...task, title: trimmedInput }
      : task
  );

  await saveTasks(updatedTasks);
  setTaskInput('');
  setEditingId(null);
};

  // UPDATE: Mark a task as completed or incomplete
  const toggleTask = async (id: string) => {
    const updatedTasks = tasks.map((task) =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task
    );

    await saveTasks(updatedTasks);
  };

  // DELETE: Remove a task
  const deleteTask = (id: string) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const updatedTasks = tasks.filter(
              (task) => task.id !== id
            );

            await saveTasks(updatedTasks);

            if (editingId === id) {
              setTaskInput('');
              setEditingId(null);
            }
          },
        },
      ]
    );
  };
const clearAllTasks = () => {
  if (tasks.length === 0) {
    Alert.alert('No Tasks', 'There are no tasks to clear.');
    return;
  }

  Alert.alert(
    'Clear All Tasks',
    'Are you sure you want to delete all tasks?',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: async () => {
          await saveTasks([]);
          setTaskInput('');
          setEditingId(null);
        },
      },
    ]
  );
};

  // Select a task for editing
  const startEditing = (task: Task) => {
    setTaskInput(task.title);
    setEditingId(task.id);
  };

  // Cancel editing
  const cancelEditing = () => {
    setTaskInput('');
    setEditingId(null);
  };

  // Display each task
  const renderTask = ({ item }: { item: Task }) => (
    <View style={styles.taskItem}>
      <Pressable
        style={styles.taskContent}
        onPress={() => toggleTask(item.id)}
      >
        <Text style={styles.checkIcon}>
          {item.completed ? '☑' : '☐'}
        </Text>

        <Text
          style={[
            styles.taskTitle,
            item.completed && styles.completedTask,
          ]}
        >
          {item.title}
        </Text>
      </Pressable>

      <Pressable
        style={styles.editButton}
        onPress={() => startEditing(item)}
      >
        <Text style={styles.buttonText}>Edit</Text>
      </Pressable>

      <Pressable
        style={styles.deleteButton}
        onPress={() => deleteTask(item.id)}
      >
        <Text style={styles.buttonText}>Delete</Text>
      </Pressable>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.heading}>My To-Do List</Text>
          <Text style={styles.subtitle}>
            Organize your tasks and stay productive.
          </Text>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Enter your task..."
            value={taskInput}
            onChangeText={setTaskInput}
            maxLength={100}
          />

          <Pressable
            style={styles.addButton}
            onPress={editingId ? updateTask : addTask}
          >
            <Text style={styles.buttonText}>
              {editingId ? 'Update' : 'Add'}
            </Text>
          </Pressable>
        </View>

      
      {editingId !== null && (
  <View style={styles.editingContainer}>
    <Text style={styles.editingText}>
      Editing: {tasks.find((task) => task.id === editingId)?.title}
    </Text>

    <Pressable onPress={cancelEditing}>
      <Text style={styles.cancelText}>Cancel editing</Text>
    </Pressable>
  </View>
)}

         <View style={styles.listHeader}>
  <Text style={styles.listHeading}>
    My Tasks ({tasks.length})
  </Text>

  <Pressable
    style={styles.clearButton}
    onPress={clearAllTasks}
  >
    <Text style={styles.buttonText}>Clear All</Text>
  </Pressable>
</View>

<View style={styles.filterContainer}>
  {(['all', 'pending', 'completed'] as const).map((item) => (
    <Pressable
      key={item}
      style={[
        styles.filterButton,
        filter === item && styles.activeFilterButton,
      ]}
      onPress={() => setFilter(item)}
    >
      <Text
        style={[
          styles.filterText,
          filter === item && styles.activeFilterText,
        ]}
      >
        {item.charAt(0).toUpperCase() + item.slice(1)}
      </Text>
    </Pressable>
  ))}
</View>

<Text style={styles.subtitle}>
  Completed: {tasks.filter((task) => task.completed).length} / {tasks.length}
</Text>

{loading ? (
  <ActivityIndicator size="large" color="#2563EB" />
) : (
  <FlatList
    data={filteredTasks}
    keyExtractor={(item) => item.id}
    renderItem={renderTask}
    ListEmptyComponent={
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>📝</Text>
        <Text style={styles.emptyText}>
          {tasks.length === 0
            ? 'No tasks yet. Add your first task!'
            : 'No tasks to display.'}
        </Text>
      </View>
    }
    />
)}
</KeyboardAvoidingView>
</SafeAreaView>
);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
    padding: 16,
  },
  header: {
    marginTop: 20,
    marginBottom: 25,
  },
  heading: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 5,
  },
  inputContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 15,
  },
  input: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 20,
    justifyContent: 'center',
    borderRadius: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  cancelText: {
    color: '#DC2626',
    marginBottom: 15,
  },
  listHeading: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginVertical: 15,
  },
  listHeader: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
},

clearButton: {
  backgroundColor: '#DC2626',
  padding: 9,
  borderRadius: 7,
},
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    gap: 8,
  },
  taskContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkIcon: {
    fontSize: 23,
    color: '#2563EB',
  },
  taskTitle: {
    flex: 1,
    fontSize: 15,
    color: '#334155',
  },
  completedTask: {
    textDecorationLine: 'line-through',
    color: '#94A3B8',
  },
  editButton: {
    backgroundColor: '#0D9488',
    padding: 9,
    borderRadius: 7,
  },
  deleteButton: {
    backgroundColor: '#DC2626',
    padding: 9,
    borderRadius: 7,
  },
  emptyContainer: {
  alignItems: 'center',
  marginTop: 30,
},

emptyIcon: {
  fontSize: 40,
  marginBottom: 10,
},
  emptyText: {
    textAlign: 'center',
    color: '#94A3B8',
    marginTop: 30,
    fontSize: 15,
  },editingContainer: {
  backgroundColor: '#DBEAFE',
  padding: 10,
  borderRadius: 8,
  marginBottom: 15,
},

editingText: {
  color: '#1D4ED8',
  fontWeight: 'bold',
  marginBottom: 8,
},
filterContainer: {
  flexDirection: 'row',
  gap: 10,
  marginBottom: 15,
},

filterButton: {
  flex: 1,
  paddingVertical: 10,
  borderRadius: 8,
  backgroundColor: '#E2E8F0',
  alignItems: 'center',
},

activeFilterButton: {
  backgroundColor: '#2563EB',
},

filterText: {
  color: '#475569',
  fontWeight: '600',
},

activeFilterText: {
  color: '#FFFFFF',
},

});
