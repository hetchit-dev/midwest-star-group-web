import { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  FileText,
  Hash,
  CheckSquare,
  ListChecks,
  Upload,
  Bell,
  Clock,
  GripVertical,
} from 'lucide-react';
import { colors } from '../../constants/colors';
import { UpdateBanner } from './UpdateBanner';
import TourLauncher from '../Tour/TourLauncher';
import {
  ADD_CATEGORY_STEPS,
  ADD_QUESTION_STEPS,
  DELETE_CATEGORY_STEPS,
  DELETE_QUESTION_STEPS,
} from '../Tour/steps/categorySteps';
import { AddCategoryDialog } from './AddCategoryDialog';
import { EditCategoryDialog } from './EditCategoryDialog';
import { DeleteCategoryDialog } from './DeleteCategoryDialog';
import { DeleteQuestionDialog } from './DeleteQuestionDialog';
import { AddQuestionDialog } from './AddQuestionDialog';
import { EditQuestionDialog } from './EditQuestionDialog';
import useFirebase from '../../hooks/useFirebase';
import PageHeader from '../../ui/PageHeader';

// Maps Firebase questionType (int) <-> internal type string
// Note: 6 and 7 are new — existing ints 1-5 must never be renumbered since
// they're already persisted on real question docs.
const TYPE_INT_TO_STRING = {
  1: 'descriptive',
  2: 'numeric',
  3: 'single-select',
  6: 'single-select-hours',
  4: 'multi-select',
  7: 'multi-select-hours',
  5: 'media-upload',
};
const TYPE_STRING_TO_INT = {
  descriptive: 1,
  numeric: 2,
  'single-select': 3,
  'single-select-hours': 6,
  'multi-select': 4,
  'multi-select-hours': 7,
  'media-upload': 5,
};

function toTypeString(questionType) {
  return TYPE_INT_TO_STRING[questionType] ?? 'descriptive';
}

function toTypeInt(typeString) {
  return TYPE_STRING_TO_INT[typeString] ?? 1;
}

function getQuestionIcon(type) {
  switch (type) {
    case 'descriptive': return <FileText className="w-4 h-4" />;
    case 'numeric': return <Hash className="w-4 h-4" />;
    case 'single-select': return <CheckSquare className="w-4 h-4" />;
    case 'single-select-hours': return <CheckSquare className="w-4 h-4" />;
    case 'multi-select': return <ListChecks className="w-4 h-4" />;
    case 'multi-select-hours': return <ListChecks className="w-4 h-4" />;
    case 'media-upload': return <Upload className="w-4 h-4" />;
    default: return <FileText className="w-4 h-4" />;
  }
}

function getTypeLabel(type) {
  switch (type) {
    case 'descriptive': return 'Text';
    case 'numeric': return 'Number';
    case 'single-select': return 'Single Select';
    case 'single-select-hours': return 'Single Select (with Hours)';
    case 'multi-select': return 'Multi Select';
    case 'multi-select-hours': return 'Multi Select (with Hours)';
    case 'media-upload': return 'Media Upload';
    default: return type;
  }
}

// Normalize a raw Firebase question doc into internal shape
function normalizeQuestion(doc) {
  return {
    id: doc.id,
    categoryId: doc.categoryId,
    title: doc.title ?? '',
    type: toTypeString(doc.questionType),
    questionType: doc.questionType,
    options: Array.isArray(doc.options) ? doc.options : [],
    sendNotification: doc.sendNotification ?? false,
    priority: Number(doc.priority ?? 0),
    minSelect: doc.minSelect ?? null,
    notes: doc.notes ?? null,
  };
}

const Categories = () => {
  const {
    collections,
    queries,
    buildWhere,
    getAllDataFromCollection,
    queryDataInCollection,
    addDataInCollection,
    updateDataInCollection,
    deleteDataFromCollection,
  } = useFirebase();

  const [categories, setCategories] = useState([]);
  const [questions, setQuestions] = useState([]); // questions for selected category
  const [questionCounts, setQuestionCounts] = useState({}); // { [categoryId]: number }
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [mutationLoading, setMutationLoading] = useState(false);

  const [addCategoryOpen, setAddCategoryOpen] = useState(false);
  const [editCategoryOpen, setEditCategoryOpen] = useState(false);
  const [deleteCategoryOpen, setDeleteCategoryOpen] = useState(false);
  const [deleteQuestionOpen, setDeleteQuestionOpen] = useState(false);
  const [addQuestionOpen, setAddQuestionOpen] = useState(false);
  const [editQuestionOpen, setEditQuestionOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  // Drag-and-drop state
  const dragIndexRef = useRef(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  // Load all categories on mount
  useEffect(() => {
    const load = async () => {
      setCategoriesLoading(true);
      const data = await getAllDataFromCollection(collections.categories);
      setCategories(data);
      setCategoriesLoading(false);
    };
    load();
  }, []);

  // Load questions whenever selected category changes
  useEffect(() => {
    if (!selectedCategory) {
      setQuestions([]);
      return;
    }
    const load = async () => {
      setQuestionsLoading(true);
      const raw = await queryDataInCollection(
        collections.questions,
        buildWhere('categoryId', queries.equalTo, selectedCategory.id)
      );
      const normalized = raw
        .map(normalizeQuestion)
        .sort((a, b) => a.priority - b.priority);
      setQuestions(normalized);
      // Update count cache
      setQuestionCounts((prev) => ({ ...prev, [selectedCategory.id]: normalized.length }));
      setQuestionsLoading(false);
    };
    load();
  }, [selectedCategory?.id]);

  const handleSelectCategory = (category) => {
    setSelectedCategory(category);
    setSelectedQuestion(null);
  };

  // --- Category CRUD ---

  const handleAddCategory = async (data) => {
    setMutationLoading(true);
    const id = await addDataInCollection(collections.categories, data);
    if (id) {
      setCategories((prev) => [...prev, { ...data, id }]);
    }
    setMutationLoading(false);
    setAddCategoryOpen(false);
  };

  const handleUpdateCategory = async (data) => {
    if (!selectedCategory) return;
    setMutationLoading(true);
    const success = await updateDataInCollection(collections.categories, selectedCategory.id, data);
    if (success) {
      setCategories((prev) =>
        prev.map((cat) => (cat.id === selectedCategory.id ? { ...cat, ...data } : cat))
      );
      setSelectedCategory((prev) => ({ ...prev, ...data }));
    }
    setMutationLoading(false);
    setEditCategoryOpen(false);
  };

  const handleDeleteCategory = async () => {
    if (!selectedCategory) return;
    setMutationLoading(true);
    // Delete all questions in this category
    const raw = await queryDataInCollection(
      collections.questions,
      buildWhere('categoryId', queries.equalTo, selectedCategory.id)
    );
    await Promise.all(raw.map((q) => deleteDataFromCollection(collections.questions, q.id)));

    const success = await deleteDataFromCollection(collections.categories, selectedCategory.id);
    if (success) {
      setCategories((prev) => prev.filter((cat) => cat.id !== selectedCategory.id));
      setSelectedCategory(null);
      setQuestions([]);
    }
    setMutationLoading(false);
    setDeleteCategoryOpen(false);
    setEditCategoryOpen(false);
  };

  // --- Question CRUD ---

  const handleAddQuestion = async (data) => {
    if (!selectedCategory) return;
    setMutationLoading(true);

    const newPriority = questions.length + 1;
    const doc = {
      categoryId: selectedCategory.id,
      title: data.title,
      questionType: toTypeInt(data.type),
      options: data.options.length > 0 ? data.options : null,
      sendNotification: data.sendNotification,
      priority: newPriority,
      minSelect: data.minSelect ?? null,
      notes: data.notes ?? null,
    };

    const id = await addDataInCollection(collections.questions, doc);
    if (id) {
      const added = normalizeQuestion({ ...doc, id });
      setQuestions((prev) => [...prev, added]);
      setQuestionCounts((prev) => ({
        ...prev,
        [selectedCategory.id]: (prev[selectedCategory.id] ?? 0) + 1,
      }));
    }
    setMutationLoading(false);
    setAddQuestionOpen(false);
  };

  const handleUpdateQuestion = async (data) => {
    if (!selectedQuestion) return;
    setMutationLoading(true);

    const update = {
      title: data.title,
      questionType: toTypeInt(data.type),
      options: data.options.length > 0 ? data.options : null,
      sendNotification: data.sendNotification,
      minSelect: data.minSelect ?? null,
      notes: data.notes ?? null,
    };

    const success = await updateDataInCollection(collections.questions, selectedQuestion.id, update);
    if (success) {
      setQuestions((prev) =>
        prev.map((q) =>
          q.id === selectedQuestion.id ? normalizeQuestion({ ...q, ...update }) : q
        )
      );
    }
    setMutationLoading(false);
    setEditQuestionOpen(false);
    setSelectedQuestion(null);
  };

  const handleDeleteQuestion = async () => {
    if (!selectedQuestion || !selectedCategory) return;
    setMutationLoading(true);
    const success = await deleteDataFromCollection(collections.questions, selectedQuestion.id);
    if (success) {
      setQuestions((prev) => prev.filter((q) => q.id !== selectedQuestion.id));
      setQuestionCounts((prev) => ({
        ...prev,
        [selectedCategory.id]: Math.max(0, (prev[selectedCategory.id] ?? 1) - 1),
      }));
    }
    setMutationLoading(false);
    setDeleteQuestionOpen(false);
    setEditQuestionOpen(false);
    setSelectedQuestion(null);
  };

  // --- Drag-and-drop reorder ---

  const handleDragStart = (index) => {
    dragIndexRef.current = index;
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    setDragOverIndex(index);
  };

  const handleDrop = async (e, dropIndex) => {
    e.preventDefault();
    const dragIndex = dragIndexRef.current;
    setDragOverIndex(null);
    dragIndexRef.current = null;

    if (dragIndex === null || dragIndex === dropIndex) return;

    // Reorder locally
    const reordered = [...questions];
    const [moved] = reordered.splice(dragIndex, 1);
    reordered.splice(dropIndex, 0, moved);

    // Assign new sequential priorities
    const withNewPriorities = reordered.map((q, i) => ({ ...q, priority: i + 1 }));
    setQuestions(withNewPriorities);

    // Persist new priorities to Firebase in parallel
    await Promise.all(
      withNewPriorities.map((q) =>
        updateDataInCollection(collections.questions, q.id, { priority: q.priority })
      )
    );
  };

  const handleDragEnd = () => {
    dragIndexRef.current = null;
    setDragOverIndex(null);
  };

  return (
    <div className="w-full">
      {/* Header */}
      <PageHeader
        title="Inspection Categories"
        subtitle="Manage inspection categories and questions"
      />

      <TourLauncher
        className="mb-6"
        tours={[
          { id: 'add-category', label: 'Help me add a category', steps: ADD_CATEGORY_STEPS },
          { id: 'add-question', label: 'Help me add a question', steps: ADD_QUESTION_STEPS },
          { id: 'delete-category', label: 'Help me delete a category', steps: DELETE_CATEGORY_STEPS },
          { id: 'delete-question', label: 'Help me delete a question', steps: DELETE_QUESTION_STEPS },
        ]}
      />

      <UpdateBanner />

      <div className="flex flex-col xl:flex-row gap-4 sm:gap-6">
        {/* Categories List — hidden on mobile once a category is selected */}
        <div
          className={`w-full xl:w-80 shrink-0 rounded-xl border ${selectedCategory ? 'hidden xl:block' : 'block'}`}
          style={{ borderColor: colors.slateGrayLight, backgroundColor: colors.white }}
        >
          <div
            className="px-5 pt-5 pb-3 border-b flex items-center justify-between"
            style={{ borderColor: colors.slateGrayLight }}
          >
            <h2 className="text-base sm:text-lg font-semibold" style={{ color: colors.primary }}>
              Categories
            </h2>
            <button
              data-tour="categories-add-button"
              onClick={() => setAddCategoryOpen(true)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md text-sm text-white hover:opacity-90"
              style={{ backgroundColor: colors.secondary }}
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
          <div className="p-4">
            {categoriesLoading ? (
              <div className="flex items-center justify-center gap-2 py-8">
                <div
                  className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
                  style={{ borderColor: colors.secondary }}
                />
                <span className="text-sm" style={{ color: colors.slateGrayMedium }}>
                  Loading categories...
                </span>
              </div>
            ) : categories.length === 0 ? (
              <p className="text-sm text-center py-8" style={{ color: colors.slateGrayMedium }}>
                No categories yet. Add one to get started.
              </p>
            ) : (
              <div
                data-tour="categories-list"
                className="space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto"
              >
                {categories.map((category) => {
                  const count = questionCounts[category.id];
                  return (
                    <button
                      key={category.id}
                      onClick={() => handleSelectCategory(category)}
                      className="w-full text-left p-4 rounded-lg transition-colors"
                      style={{
                        backgroundColor:
                          selectedCategory?.id === category.id
                            ? colors.tealBackground
                            : colors.offWhite,
                        borderLeft:
                          selectedCategory?.id === category.id
                            ? `3px solid ${colors.secondary}`
                            : '3px solid transparent',
                      }}
                    >
                      <p className="font-medium mb-1" style={{ color: colors.primary }}>
                        {category.title}
                      </p>
                      <p className="text-xs mb-2" style={{ color: colors.slateGrayMedium }}>
                        {category.description}
                      </p>
                      <div className="flex items-center justify-between mb-2">
                        {category.hours ? (
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" style={{ color: colors.secondary }} />
                            <span className="text-xs font-medium" style={{ color: colors.secondary }}>
                              {category.hours} {Number(category.hours) === 1 ? 'hour' : 'hours'}
                            </span>
                          </div>
                        ) : (
                          <span />
                        )}
                        {count !== undefined && (
                          <span className="text-xs" style={{ color: colors.slateGrayMedium }}>
                            {count} question{count !== 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                      <span className="text-sm font-semibold" style={{ color: colors.secondary }}>
                        ${Number(category.amount).toFixed(2)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Questions Panel — hidden on mobile until a category is selected */}
        <div
          className={`flex-1 min-w-0 rounded-xl border ${!selectedCategory ? 'hidden xl:block' : 'block'}`}
          style={{ borderColor: colors.slateGrayLight, backgroundColor: colors.white }}
        >
          <div className="px-6 pt-5 pb-4 border-b" style={{ borderColor: colors.slateGrayLight }}>
            <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-3">
              <div>
                {/* Back button — mobile only */}
                {selectedCategory && (
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className="flex xl:hidden items-center gap-1.5 text-sm mb-3 -ml-1"
                    style={{ color: colors.secondary }}
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Categories
                  </button>
                )}
                <h2 className="text-base sm:text-lg font-semibold mb-1" style={{ color: colors.primary }}>
                  {selectedCategory ? selectedCategory.title : 'Select a Category'}
                </h2>
                {selectedCategory && (
                  <>
                    <p className="text-sm mb-1" style={{ color: colors.slateGrayMedium }}>
                      {selectedCategory.description}
                    </p>
                    <div className="flex items-center gap-3 text-xs mt-2">
                      {selectedCategory.hours ? (
                        <>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" style={{ color: colors.secondary }} />
                            <span style={{ color: colors.secondary }}>
                              {selectedCategory.hours} {Number(selectedCategory.hours) === 1 ? 'hour' : 'hours'}
                            </span>
                          </div>
                          <span style={{ color: colors.slateGrayMedium }}>•</span>
                        </>
                      ) : null}
                      <span className="font-semibold" style={{ color: colors.secondary }}>
                        ${Number(selectedCategory.amount).toFixed(2)}
                      </span>
                    </div>
                  </>
                )}
              </div>
              {selectedCategory && (
                <div className="flex items-center gap-2 w-full xl:w-auto">
                  {/* Icon-only secondary actions */}
                  <button
                    onClick={() => setEditCategoryOpen(true)}
                    title="Edit category"
                    className="w-9 h-9 flex items-center justify-center rounded-md border transition-colors hover:bg-gray-50 shrink-0"
                    style={{ borderColor: colors.slateGrayLight, color: colors.slateGrayDark }}
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    data-tour="category-delete-button"
                    onClick={() => setDeleteCategoryOpen(true)}
                    title="Delete category"
                    className="w-9 h-9 flex items-center justify-center rounded-md border transition-colors hover:bg-red-50 shrink-0"
                    style={{ borderColor: colors.errorLight, color: colors.error }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  {/* Primary action — full width on mobile, auto on desktop */}
                  <button
                    data-tour="category-add-question-button"
                    onClick={() => setAddQuestionOpen(true)}
                    className="flex items-center justify-center gap-2 h-9 px-4 rounded-lg text-sm font-medium text-white hover:opacity-90 transition-opacity flex-1 xl:flex-none"
                    style={{ backgroundColor: colors.secondary }}
                  >
                    <Plus className="w-4 h-4 shrink-0" />
                    Add Question
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="p-6">
            {!selectedCategory ? (
              <div
                className="flex items-center justify-center rounded-lg"
                style={{ height: 'calc(100vh - 350px)', backgroundColor: colors.offWhite }}
              >
                <p className="text-center" style={{ color: colors.slateGrayMedium }}>
                  Please select a category to view questions
                </p>
              </div>
            ) : questionsLoading ? (
              <div className="flex items-center justify-center gap-2 py-16">
                <div
                  className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
                  style={{ borderColor: colors.secondary }}
                />
                <span className="text-sm" style={{ color: colors.slateGrayMedium }}>
                  Loading questions...
                </span>
              </div>
            ) : questions.length > 0 ? (
              <div className="space-y-3">
                {questions.map((question, index) => (
                  <div
                    key={question.id}
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={(e) => handleDrop(e, index)}
                    onDragEnd={handleDragEnd}
                    className="flex items-center gap-3 p-4 rounded-lg transition-shadow"
                    style={{
                      border: `1px solid ${dragOverIndex === index ? colors.secondary : colors.slateGrayLight}`,
                      backgroundColor: dragOverIndex === index ? colors.tealBackground : colors.white,
                      cursor: 'grab',
                    }}
                  >
                    <GripVertical className="w-5 h-5 shrink-0" style={{ color: colors.slateGrayMedium }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium"
                          style={{ backgroundColor: colors.tealBackground, color: colors.secondary }}
                        >
                          {getQuestionIcon(question.type)}
                          {getTypeLabel(question.type)}
                        </span>
                        {question.sendNotification && (
                          <span
                            className="flex items-center gap-1 px-2 py-0.5 rounded text-xs"
                            style={{ backgroundColor: colors.errorBackground, color: colors.error }}
                          >
                            <Bell className="w-3 h-3" />
                            Notify
                          </span>
                        )}
                      </div>
                      <p className="font-medium text-sm" style={{ color: colors.primary }}>
                        {question.title}
                      </p>
                      {question.options.length > 0 && (
                        <p className="text-xs mt-1" style={{ color: colors.slateGrayMedium }}>
                          Options: {question.options.join(', ')}
                        </p>
                      )}
                    </div>
                    <button
                      data-tour="question-edit-button"
                      onClick={() => {
                        setSelectedQuestion(question);
                        setEditQuestionOpen(true);
                      }}
                      onMouseDown={(e) => e.stopPropagation()}
                      className="px-3 py-1.5 rounded-md text-sm border hover:bg-teal-50 flex items-center shrink-0"
                      style={{ borderColor: colors.slateGrayLight, color: colors.secondary, cursor: 'pointer' }}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="flex flex-col items-center justify-center py-16 rounded-lg"
                style={{ backgroundColor: colors.offWhite }}
              >
                <FileText className="w-12 h-12 mb-4" style={{ color: colors.slateGrayMedium }} />
                <p className="text-lg font-medium mb-2" style={{ color: colors.primary }}>
                  No questions found!
                </p>
                <p className="text-sm mb-4" style={{ color: colors.slateGrayMedium }}>
                  Please add a question to get started.
                </p>
                <button
                  onClick={() => setAddQuestionOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 rounded-md text-sm text-white hover:opacity-90"
                  style={{ backgroundColor: colors.secondary }}
                >
                  <Plus className="w-4 h-4" />
                  Add Question
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <AddCategoryDialog
        open={addCategoryOpen}
        onOpenChange={setAddCategoryOpen}
        onSave={handleAddCategory}
        loading={mutationLoading}
      />
      {selectedCategory && (
        <>
          <EditCategoryDialog
            open={editCategoryOpen}
            onOpenChange={setEditCategoryOpen}
            category={selectedCategory}
            onSave={handleUpdateCategory}
            onDelete={() => { setEditCategoryOpen(false); setDeleteCategoryOpen(true); }}
            loading={mutationLoading}
          />
          <DeleteCategoryDialog
            open={deleteCategoryOpen}
            onOpenChange={setDeleteCategoryOpen}
            category={selectedCategory}
            onConfirm={handleDeleteCategory}
            loading={mutationLoading}
          />
          <AddQuestionDialog
            open={addQuestionOpen}
            onOpenChange={setAddQuestionOpen}
            onSave={handleAddQuestion}
            loading={mutationLoading}
          />
        </>
      )}
      {selectedQuestion && selectedCategory && (
        <>
          <EditQuestionDialog
            open={editQuestionOpen}
            onOpenChange={setEditQuestionOpen}
            question={selectedQuestion}
            onSave={handleUpdateQuestion}
            onDelete={() => { setEditQuestionOpen(false); setDeleteQuestionOpen(true); }}
            loading={mutationLoading}
          />
          <DeleteQuestionDialog
            open={deleteQuestionOpen}
            onOpenChange={setDeleteQuestionOpen}
            question={selectedQuestion}
            onConfirm={handleDeleteQuestion}
            loading={mutationLoading}
          />
        </>
      )}
    </div>
  );
};

export default Categories;
