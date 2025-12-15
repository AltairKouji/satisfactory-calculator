import React, { useState, useEffect } from 'react';
import './App.css';
import ProductNode from './components/ProductNode';
import Sidebar from './components/Sidebar';

let nodeIdCounter = 0;

function App() {
  const [treeData, setTreeData] = useState(null);

  useEffect(() => {
    // 初始化根节点
    const rootNode = createNode('最终产物', null, true);
    setTreeData(rootNode);
  }, []);

  const createNode = (name, parent, isRoot = false) => {
    return {
      id: nodeIdCounter++,
      name: name,
      unitOutput: 0,
      targetOutput: 0,
      recipeRatio: 0,
      machinesNeeded: 0,
      children: [],
      parent: parent,
      isRoot: isRoot
    };
  };

  const findNode = (node, id) => {
    if (node.id === id) return node;
    if (node.children) {
      for (let child of node.children) {
        const found = findNode(child, id);
        if (found) return found;
      }
    }
    return null;
  };

  const updateNode = (nodeId, field, value) => {
    const updateRecursive = (node) => {
      if (node.id === nodeId) {
        return { ...node, [field]: value };
      }
      if (node.children && node.children.length > 0) {
        return {
          ...node,
          children: node.children.map(child => updateRecursive(child))
        };
      }
      return node;
    };

    setTreeData(prev => updateRecursive(prev));
  };

  const addChild = (parentId) => {
    const addChildRecursive = (node) => {
      if (node.id === parentId) {
        const newChild = createNode('子材料', node);
        return {
          ...node,
          children: [...node.children, newChild]
        };
      }
      if (node.children && node.children.length > 0) {
        return {
          ...node,
          children: node.children.map(child => addChildRecursive(child))
        };
      }
      return node;
    };

    setTreeData(prev => addChildRecursive(prev));
  };

  const removeNode = (nodeId) => {
    const removeRecursive = (node) => {
      if (node.children && node.children.length > 0) {
        return {
          ...node,
          children: node.children
            .filter(child => child.id !== nodeId)
            .map(child => removeRecursive(child))
        };
      }
      return node;
    };

    setTreeData(prev => removeRecursive(prev));
  };

  const calculate = () => {
    const summary = {};

    const calculateNode = (node, parentTotalOutput = null) => {
      if (!node.name || node.name === '最终产物' || node.name === '子材料') {
        return false;
      }

      if (!node.unitOutput || node.unitOutput <= 0) {
        return false;
      }

      let totalNeed;
      if (node.isRoot) {
        if (!node.targetOutput || node.targetOutput <= 0) {
          return false;
        }
        totalNeed = node.targetOutput;
      } else {
        if (!node.recipeRatio || node.recipeRatio <= 0 || !parentTotalOutput) {
          return false;
        }
        totalNeed = parentTotalOutput * node.recipeRatio;
      }

      const machinesNeeded = Math.ceil(totalNeed / node.unitOutput);

      // 更新节点的机器数
      updateNode(node.id, 'machinesNeeded', machinesNeeded);

      if (summary[node.name]) {
        summary[node.name] += machinesNeeded;
      } else {
        summary[node.name] = machinesNeeded;
      }

      if (node.children && node.children.length > 0) {
        node.children.forEach(child => calculateNode(child, totalNeed));
      }

      return true;
    };

    if (!calculateNode(treeData)) {
      alert('⚠️ 请填写完整的信息：\n- 最终产物：名称、单机产量、目标总产量\n- 子材料：名称、单机产量、配方用量');
      return null;
    }

    return summary;
  };

  const saveRecipe = (recipeName) => {
    if (!recipeName) {
      alert('⚠️ 请输入配方名称');
      return;
    }

    if (!treeData.name || treeData.name === '最终产物') {
      alert('⚠️ 请先填写配方内容');
      return;
    }

    let recipes = JSON.parse(localStorage.getItem('satisfactoryRecipes') || '{}');
    recipes[recipeName] = {
      name: recipeName,
      data: treeData,
      savedAt: new Date().toISOString()
    };

    localStorage.setItem('satisfactoryRecipes', JSON.stringify(recipes));
    alert(`✅ 配方"${recipeName}"已保存！`);
  };

  const loadRecipe = (recipeName) => {
    const recipes = JSON.parse(localStorage.getItem('satisfactoryRecipes') || '{}');
    if (!recipes[recipeName]) {
      alert('❌ 配方不存在');
      return;
    }

    if (window.confirm(`确定要加载配方"${recipeName}"吗？当前内容将被覆盖。`)) {
      const loadedData = recipes[recipeName].data;
      nodeIdCounter = getMaxNodeId(loadedData) + 1;
      setTreeData(loadedData);
      alert(`✅ 已加载配方"${recipeName}"`);
    }
  };

  const deleteRecipe = (recipeName) => {
    if (window.confirm(`确定要删除配方"${recipeName}"吗？`)) {
      let recipes = JSON.parse(localStorage.getItem('satisfactoryRecipes') || '{}');
      delete recipes[recipeName];
      localStorage.setItem('satisfactoryRecipes', JSON.stringify(recipes));
      return true;
    }
    return false;
  };

  const getMaxNodeId = (node) => {
    let maxId = node.id;
    if (node.children) {
      node.children.forEach(child => {
        maxId = Math.max(maxId, getMaxNodeId(child));
      });
    }
    return maxId;
  };

  const exportRecipe = () => {
    const recipeName = treeData.name || '配方';
    if (!treeData.name || treeData.name === '最终产物') {
      alert('⚠️ 请先填写配方内容');
      return;
    }

    const data = {
      name: recipeName,
      data: treeData,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${recipeName}_配方.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importRecipe = (file) => {
    const reader = new FileReader();
    reader.onload = function(e) {
      try {
        const imported = JSON.parse(e.target.result);
        if (!imported.data) {
          alert('❌ 无效的配方文件');
          return;
        }

        if (window.confirm(`确定要导入配方"${imported.name || '未命名'}"吗？当前内容将被覆盖。`)) {
          nodeIdCounter = getMaxNodeId(imported.data) + 1;
          setTreeData(imported.data);
          alert('✅ 配方导入成功！');
        }
      } catch (err) {
        alert('❌ 文件格式错误');
      }
    };
    reader.readAsText(file);
  };

  if (!treeData) return <div>加载中...</div>;

  return (
    <div className="app">
      <header className="app-header">
        <h1>生产树计算器</h1>
        <div className="subtitle">SATISFACTORY PRODUCTION CALCULATOR</div>
      </header>

      <div className="main-layout">
        <div className="tree-canvas">
          <ProductNode
            node={treeData}
            updateNode={updateNode}
            addChild={addChild}
            removeNode={removeNode}
          />
        </div>

        <Sidebar
          calculate={calculate}
          saveRecipe={saveRecipe}
          loadRecipe={loadRecipe}
          deleteRecipe={deleteRecipe}
          exportRecipe={exportRecipe}
          importRecipe={importRecipe}
        />
      </div>
    </div>
  );
}

export default App;
