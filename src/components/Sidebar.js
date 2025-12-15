import React, { useState, useEffect } from 'react';
import './Sidebar.css';

function Sidebar({ calculate, saveRecipe, loadRecipe, deleteRecipe, exportRecipe, importRecipe }) {
  const [recipeName, setRecipeName] = useState('');
  const [showLoadPanel, setShowLoadPanel] = useState(false);
  const [savedRecipes, setSavedRecipes] = useState({});
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    loadSavedRecipes();
  }, []);

  const loadSavedRecipes = () => {
    const recipes = JSON.parse(localStorage.getItem('satisfactoryRecipes') || '{}');
    setSavedRecipes(recipes);
  };

  const handleSave = () => {
    saveRecipe(recipeName);
    setRecipeName('');
    loadSavedRecipes();
  };

  const handleLoad = (name) => {
    loadRecipe(name);
    setShowLoadPanel(false);
  };

  const handleDelete = (name) => {
    if (deleteRecipe(name)) {
      loadSavedRecipes();
    }
  };

  const handleCalculate = () => {
    const result = calculate();
    if (result) {
      setSummary(result);
    }
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (file) {
      importRecipe(file);
    }
    e.target.value = '';
  };

  return (
    <div className="sidebar">
      <div className="panel">
        <div className="panel-title">💾 配方管理</div>
        <div className="input-group">
          <label>配方名称</label>
          <input
            type="text"
            value={recipeName}
            placeholder="例如：强化铁板配方"
            onChange={(e) => setRecipeName(e.target.value)}
          />
        </div>
        <div className="button-grid">
          <button className="btn-small" onClick={handleSave}>
            💾 保存配方
          </button>
          <button className="btn-small" onClick={() => setShowLoadPanel(!showLoadPanel)}>
            📂 加载配方
          </button>
        </div>
        <div className="button-grid">
          <button className="btn-small" onClick={exportRecipe}>
            📤 导出JSON
          </button>
          <button className="btn-small" onClick={() => document.getElementById('importFile').click()}>
            📥 导入JSON
          </button>
        </div>
        <input
          type="file"
          id="importFile"
          accept=".json"
          style={{ display: 'none' }}
          onChange={handleImport}
        />
      </div>

      {showLoadPanel && (
        <div className="panel">
          <div className="panel-title">📂 已保存配方</div>
          {Object.keys(savedRecipes).length === 0 ? (
            <div className="empty-state">暂无保存的配方</div>
          ) : (
            <div className="recipe-list">
              {Object.entries(savedRecipes).map(([name, recipe]) => (
                <div key={name} className="recipe-item">
                  <div className="recipe-header">
                    <span className="recipe-name">{name}</span>
                    <button
                      className="btn-small danger"
                      onClick={() => handleDelete(name)}
                    >
                      ✕
                    </button>
                  </div>
                  <div className="recipe-date">
                    保存时间：{new Date(recipe.savedAt).toLocaleString('zh-CN')}
                  </div>
                  <button
                    className="btn-small load-btn"
                    onClick={() => handleLoad(name)}
                  >
                    📂 加载此配方
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="panel">
        <div className="panel-title">📋 使用说明</div>
        <div className="instructions">
          <ul>
            <li><strong>最终产物</strong>：填写目标总产量</li>
            <li><strong>子材料</strong>：填写配方用量（单个上级产品需要多少）</li>
            <li>例如：1个强化铁板需要4个铁板</li>
            <li>系统自动计算总需求和机器数</li>
            <li>相同材料会自动汇总</li>
          </ul>
        </div>
        <button className="calculate-btn" onClick={handleCalculate}>
          ⚡ 开始计算
        </button>
      </div>

      {summary && (
        <div className="panel">
          <div className="panel-title">📊 机器汇总</div>
          <div className="summary-content">
            {Object.entries(summary)
              .sort((a, b) => b[1] - a[1])
              .map(([name, count]) => (
                <div key={name} className="summary-item">
                  <span className="summary-name">{name}</span>
                  <span className="summary-count">{count} 台</span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Sidebar;
