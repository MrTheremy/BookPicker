import React, { useState, useEffect } from "react";
import { StyleSheet, Text, TextInput, View, FlatList } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  PaperProvider,
  Button,
  Appbar,
  List,
  Divider,
  Modal,
} from "react-native-paper";
import { theme } from "@/theme/theme";

export default function App() {
  const [text, setText] = useState("");
  const [items, setItems] = useState<{ id: string; value: string }[]>([]);
  const [visible, setVisible] = React.useState(false);
  const [selectedBook, setSelectedBook] = useState<string>("");

  // Load saved items when the app starts
  useEffect(() => {
    const loadItems = async () => {
      try {
        const saved = await AsyncStorage.getItem("myItems");
        if (saved) {
          setItems(JSON.parse(saved));
        }
      } catch (err) {
        console.error("Error loading items", err);
      }
    };
    loadItems();
  }, []);

  // Save items whenever they change
  useEffect(() => {
    const saveItems = async () => {
      try {
        await AsyncStorage.setItem("myItems", JSON.stringify(items));
      } catch (err) {
        console.error("Error saving items", err);
      }
    };
    saveItems();
  }, [items]);

  const addItem = () => {
    if (text.trim().length > 0) {
      setItems([...items, { id: Date.now().toString(), value: text }]);
      setText("");
    }
  };

  const deleteItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const showModal = () => {
    if (items.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * items.length);
    setSelectedBook(items[randomIndex].id);

    setVisible(true);
  };
  const handleOk = () => {
    deleteItem(selectedBook);
    setVisible(false);
  };

  const hideModal = () => setVisible(false);

  return (
    <PaperProvider theme={theme}>
      <Appbar.Header>
        <Appbar.Content title="The book backlog" />
      </Appbar.Header>
      <View style={styles.container}>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Add a book"
            value={text}
            onChangeText={setText}
          />
          <Button mode="contained" onPress={addItem}>
            Add
          </Button>
        </View>

        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          ItemSeparatorComponent={Divider}
          renderItem={({ item }) => (
            <List.Item
              title={item.value}
              right={(props) => (
                <Button compact mode="text" onPress={() => deleteItem(item.id)}>
                  Delete
                </Button>
              )}
            />
          )}
        />

        <Modal
          visible={visible}
          onDismiss={hideModal}
          contentContainerStyle={styles.modalStyle}
        >
          <Text style={styles.title}>Selected Book:</Text>
          <Text>
            {items.find((item) => item.id === selectedBook)?.value ?? ""}
          </Text>

          <View style={styles.buttonRow}>
            <Button mode="contained" style={styles.button} onPress={handleOk}>
              OK
            </Button>
            <Button
              mode="contained"
              style={styles.button}
              buttonColor={theme.colors.secondary}
              onPress={hideModal}
            >
              No
            </Button>
          </View>
        </Modal>

        <View style={styles.randomButton}>
          <Button mode="contained" onPress={showModal}>
            Select Random Book
          </Button>
        </View>
      </View>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
    paddingHorizontal: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: "row",
    marginBottom: 20,
  },
  input: {
    flex: 1,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    marginRight: 10,
    padding: 8,
  },
  listItem: {
    fontSize: 18,
    paddingVertical: 6,
  },
  randomButton: {
    marginBottom: 20,
  },
  modalStyle: {
    backgroundColor: "white",
    padding: 20,
    margin: 20,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  button: {
    flex: 1,
    marginHorizontal: 4,
  },
});
