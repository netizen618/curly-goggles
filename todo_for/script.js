/*
  script.js(動き)
  ToDoの追加・完了・削除、件数の表示、ブラウザへの保存をするファイルです。
*/

// ===== 保存に使う名前(localStorageのキー) =====
const STORAGE_KEY = "todo_for_items";

// ===== 画面の部品を取り出す =====
const form = document.getElementById("todoForm");
const input = document.getElementById("todoInput");
const list = document.getElementById("todoList");
const countText = document.getElementById("todoCount");
const emptyMessage = document.getElementById("emptyMessage");
const headerImage = document.getElementById("headerImage");

// ===== 画像が読み込めなかったときは、画像だけを隠す =====
// (ほかの機能はそのまま使えます)
if (headerImage) {
  headerImage.addEventListener("error", function () {
    headerImage.classList.add("hidden");
  });
}

// ===== ToDoのデータ(配列) =====
// 1件は { id: 番号, text: "内容", done: 完了したか } の形で持ちます
let todos = loadTodos();

// ===== ブラウザから読み込む =====
function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    // 読み込みに失敗したときは、空のリストから始める
    return [];
  }
}

// ===== ブラウザに保存する =====
function saveTodos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    // 保存できない環境でも、アプリは止まらないようにする
    console.warn("保存できませんでした:", error);
  }
}

// ===== 画面を作り直す =====
function render() {
  // 一覧をいったん空にする
  list.innerHTML = "";

  // 1件ずつ画面に並べる
  todos.forEach(function (todo) {
    const li = document.createElement("li");
    li.className = "todo-item";
    if (todo.done) {
      li.classList.add("done");
    }

    // チェックボックス(完了にする)
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.setAttribute("aria-label", "完了にする");
    checkbox.addEventListener("change", function () {
      toggleTodo(todo.id);
    });

    // やることの文字(textContentを使って安全に表示)
    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = todo.text;

    // 削除ボタン
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "削除";
    deleteButton.addEventListener("click", function () {
      deleteTodo(todo.id);
    });

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(deleteButton);
    list.appendChild(li);
  });

  // 残りの件数を表示する
  const total = todos.length;
  const remaining = todos.filter(function (todo) {
    return !todo.done;
  }).length;
  countText.textContent = "残り " + remaining + " 件(全部で " + total + " 件)";

  // 何もないときはメッセージを表示する
  if (total === 0) {
    emptyMessage.classList.remove("hidden");
  } else {
    emptyMessage.classList.add("hidden");
  }
}

// ===== 追加する =====
function addTodo(text) {
  todos.push({
    id: Date.now(), // 時刻を番号として使う
    text: text,
    done: false
  });
  saveTodos();
  render();
}

// ===== 完了/未完了を切りかえる =====
function toggleTodo(id) {
  todos = todos.map(function (todo) {
    if (todo.id === id) {
      return { id: todo.id, text: todo.text, done: !todo.done };
    }
    return todo;
  });
  saveTodos();
  render();
}

// ===== 削除する =====
function deleteTodo(id) {
  todos = todos.filter(function (todo) {
    return todo.id !== id;
  });
  saveTodos();
  render();
}

// ===== 「追加」ボタン・Enterキーのとき =====
// フォームの送信を使うので、ボタンでもEnterキーでも同じように動きます
form.addEventListener("submit", function (event) {
  event.preventDefault(); // ページの再読み込みを止める
  const text = input.value.trim(); // 前後の空白を取る
  if (text === "") {
    return; // 空のときは何もしない
  }
  addTodo(text);
  input.value = "";
  input.focus();
});

// ===== 最初に画面を表示する =====
render();