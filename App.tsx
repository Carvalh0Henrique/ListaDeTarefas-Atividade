import { StatusBar } from "expo-status-bar";
import { useReducer, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Button,
  Pressable,
} from "react-native";

type Task = { id: string; name: string; isDone: boolean };

type AppState = { tasks: Task[]; selectedIds: string[] };

type Action =
  | { type: "add-new-task"; inputValue: string }
  | { type: "toggle-select"; id: string }
  | { type: "delete-selected" };

/** UUID v4 exclusivo por tarefa (fallback se `randomUUID` não existir). */
function newTaskId(): string {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === "function") {
    return c.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}-${Math.random().toString(36).slice(2, 11)}`;
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "add-new-task": {
      const id = newTaskId();
      return {
        ...state,
        tasks: [...state.tasks, { id, name: action.inputValue, isDone: false }],
      };
    }
    case "toggle-select": {
      const has = state.selectedIds.includes(action.id);
      return {
        ...state,
        selectedIds: has
          ? state.selectedIds.filter((x) => x !== action.id)
          : [...state.selectedIds, action.id],
      };
    }
    case "delete-selected": {
      const set = new Set(state.selectedIds);
      return {
        tasks: state.tasks.filter((t) => !set.has(t.id)),
        selectedIds: [],
      };
    }
    default:
      return state;
  }
}

export default function App() {
  const [inputValue, setInputValue] = useState("");
  const [state, dispatch] = useReducer(reducer, {
    tasks: [],
    selectedIds: [],
  });

  const handleAddTask = () => {
    dispatch({ type: "add-new-task", inputValue });
    setInputValue("");
  };

  const selectedCount = state.selectedIds.length;

  return (
    <View style={styles.container}>
      <View style={styles.inline}>
        <TextInput
          style={styles.enter}
          value={inputValue}
          onChangeText={(text) => setInputValue(text)}
        ></TextInput>
        <Button title="adiconar tarefa" onPress={handleAddTask}></Button>
      </View>
      {selectedCount > 0 ? (
        <View style={styles.toolbar}>
          <Text style={styles.toolbarText}>
            {selectedCount} selecionada{selectedCount !== 1 ? "s" : ""}
          </Text>
          <Button
            title="Excluir selecionadas"
            onPress={() => dispatch({ type: "delete-selected" })}
            color="#c62828"
          />
        </View>
      ) : null}
      {state.tasks.map((task) => {
        const checked = state.selectedIds.includes(task.id);
        return (
          <Pressable
            key={task.id}
            style={[styles.row, { marginTop: 10 }]}
            onPress={() => dispatch({ type: "toggle-select", id: task.id })}
          >
            <View style={[styles.checkbox, checked && styles.checkboxOn]}>
              {checked ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
            <Text style={[styles.enter, styles.taskName]}>{task.name}</Text>
          </Pressable>
        );
      })}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#971ee7",
    alignItems: "center",
    justifyContent: "center",
  },
  big: {
    fontSize: 30,
    fontWeight: 800,
  },
  inline: {
    flexDirection: "row",
  },
  enter: {
    borderColor: "#fff",
    borderWidth: 1,
    backgroundColor: "#4afcfc",
    width: 160,
    color: "white",
  },
  toolbar: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  toolbarText: {
    color: "#fff",
    fontWeight: "600",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: "#fff",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  checkboxOn: {
    backgroundColor: "#4afcfc",
    borderColor: "#4afcfc",
  },
  checkmark: {
    color: "#971ee7",
    fontWeight: "800",
    fontSize: 14,
  },
  taskName: {
    flex: 1,
    maxWidth: 220,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
});
