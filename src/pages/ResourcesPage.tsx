import { useState } from 'react';
import { BookMarked, FileStack, FileText, Headphones, PenTool } from 'lucide-react';
import ArticleTab from './resources/ArticleTab';
import PodcastTab from './resources/PodcastTab';
import WritingTab from './resources/WritingTab';
import VocabularyTab from './resources/VocabularyTab';
import './ResourcesPage.css';

type TabType = 'article' | 'podcasts' | 'writing' | 'vocabulary';

const TABS = [
  { id: 'article' as TabType, label: 'Article', icon: FileText },
  { id: 'podcasts' as TabType, label: 'Podcasts', icon: Headphones },
  { id: 'writing' as TabType, label: 'Writing', icon: PenTool },
  { id: 'vocabulary' as TabType, label: 'Vocabulary', icon: BookMarked },
];

export default function ResourcesPage() {
  const [activeTab, setActiveTab] = useState<TabType>('article');

  return (
    <div className="resources-page">
      <div className="page-title-section">
        <div className="page-title-content">
          <FileStack className="page-title-icon" />
          <div>
            <h1 className="page-title">Resurslar</h1>
            <p className="page-subtitle">Barcha materiallarni bir joyda boshqaring</p>
          </div>
        </div>
      </div>

      <div className="tabs-container">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon className="tab-icon" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'article' && <ArticleTab />}
      {activeTab === 'podcasts' && <PodcastTab />}
      {activeTab === 'writing' && <WritingTab />}
      {activeTab === 'vocabulary' && <VocabularyTab />}
    </div>
  );
}
