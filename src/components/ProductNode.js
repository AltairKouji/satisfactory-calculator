import React from 'react';
import './ProductNode.css';

function ProductNode({ node, updateNode, addChild, removeNode }) {
  const isRoot = node.isRoot;

  // 计算实际总需求
  let totalNeed = node.targetOutput || 0;
  if (!isRoot && node.parent && node.parent.targetOutput && node.recipeRatio) {
    totalNeed = node.parent.targetOutput * node.recipeRatio;
  }

  return (
    <div className="product-node-wrapper">
      <div className={`node ${isRoot ? 'root' : ''}`}>
        <div className="node-header">
          <div className="node-title">
            {isRoot ? '🎯 ' : '📦 '}
            {isRoot ? '最终产物' : '材料'}
          </div>
          <div className="node-controls">
            {!isRoot && (
              <button
                className="btn-small danger"
                onClick={() => removeNode(node.id)}
              >
                ✕ 删除
              </button>
            )}
          </div>
        </div>

        <div className="input-row">
          <div className="input-group">
            <label>产品名称</label>
            <input
              type="text"
              value={node.name === '最终产物' || node.name === '子材料' ? '' : node.name}
              placeholder={isRoot ? '例如：强化铁板' : '例如：铁板'}
              onChange={(e) => updateNode(node.id, 'name', e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>
              单机产量 <span className="tooltip" title="个/分钟">ⓘ</span>
            </label>
            <input
              type="number"
              value={node.unitOutput || ''}
              placeholder={isRoot ? '5' : '20'}
              step="0.1"
              onChange={(e) => updateNode(node.id, 'unitOutput', parseFloat(e.target.value))}
            />
          </div>
          <div className="input-group">
            <label>
              {isRoot ? '目标总产量' : '配方用量'}{' '}
              <span
                className="tooltip"
                title={isRoot ? '你想要的总产量(个/分钟)' : '单个上级产品需要多少个'}
              >
                ⓘ
              </span>
            </label>
            <input
              type="number"
              value={isRoot ? (node.targetOutput || '') : (node.recipeRatio || '')}
              placeholder={isRoot ? '30' : '4'}
              step="0.1"
              onChange={(e) =>
                updateNode(
                  node.id,
                  isRoot ? 'targetOutput' : 'recipeRatio',
                  parseFloat(e.target.value)
                )
              }
            />
          </div>
        </div>

        {!isRoot && totalNeed > 0 && (
          <div className="total-need">
            📊 总需求：{totalNeed.toFixed(2)} 个/分钟
          </div>
        )}

        {node.machinesNeeded > 0 && (
          <div className="result-badge">
            需要 {node.machinesNeeded} 台机器
          </div>
        )}

        <button className="add-child-btn" onClick={() => addChild(node.id)}>
          ➕ 添加子材料
        </button>
      </div>

      {node.children && node.children.length > 0 && (
        <div className="children-container">
          {node.children.map((child) => (
            <ProductNode
              key={child.id}
              node={child}
              updateNode={updateNode}
              addChild={addChild}
              removeNode={removeNode}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductNode;
