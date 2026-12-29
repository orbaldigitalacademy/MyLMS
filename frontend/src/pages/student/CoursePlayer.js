import StudioAssessments from '../../components/StudioAssessments';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { LessonReading } from '../../components/StudioLearning';
import StudentSidebar from '../../components/StudentSidebar';
import { Button } from '../../components/ui/button';
import { Checkbox } from '../../components/ui/checkbox';
import { coursesAPI, lessonsAPI, enrollmentsAPI, quizzesAPI } from '../../services/api';
import { toast } from 'sonner';
import {
  ArrowLeft,
  Play,
  CheckCircle,
  ChevronRight,
} from 'lucide-react';

const CoursePlayer = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [completedLessons, setCompletedLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [lessonQuiz, setLessonQuiz] = useState(null);
  const [checkingQuiz, setCheckingQuiz] = useState(false);
  const selectedLesson = React.useRef(null);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      setLoading(true);
      setHasAccess(false);
      setCourse(null);
      selectedLesson.current = null;
      setCurrentLesson(null);
      setLessonQuiz(null);
      setCompletedLessons([]);
      try {
        // Check access first
        const accessRes = await enrollmentsAPI.checkAccess(courseId);

        if (!active) return;
        if (!accessRes.data.has_access) {
          toast.error('You do not have access to this course');
          navigate('/dashboard/courses');
          return;
        }

        setHasAccess(true);

        const [courseRes, lessonsRes, enrollmentsRes] =
          await Promise.all([
            coursesAPI.getOne(courseId),
            lessonsAPI.getByCourse(courseId),
            enrollmentsAPI.getMy(),
          ]);

        if (!active) return;
        setCourse(courseRes.data);
        setLessons(lessonsRes.data);

        const enrollment = enrollmentsRes.data.find(
          (e) => String(e.course_id) === String(courseId)
        );

        if (enrollment) {
          setCompletedLessons(enrollment.completed_lessons || []);
        }

        // Set first lesson as current
        if (lessonsRes.data.length > 0) {
          selectedLesson.current = lessonsRes.data[0].id;
          setCurrentLesson(lessonsRes.data[0]);
        }
      } catch (error) {
        if (!active) return;
        console.error('Failed to fetch course:', error);
        toast.error('Failed to load course');
        navigate('/dashboard/courses');
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchData();
    return () => { active = false; };
  }, [courseId, navigate]);

  // Check whether a lesson has a quiz
  const checkLessonQuiz = async (lessonId) => {
    if (selectedLesson.current !== lessonId) return;
    try {
      setCheckingQuiz(true);
      setLessonQuiz(null);

      const response = await quizzesAPI.getByLesson(lessonId);

      if (selectedLesson.current === lessonId) setLessonQuiz(response.data);
    } catch (error) {
      if (selectedLesson.current !== lessonId) return;
      // 404 simply means this lesson has no quiz
      if (error.response?.status === 404) {
        setLessonQuiz(null);
      } else {
        console.error('Failed to check lesson quiz:', error);
        setLessonQuiz(null);
      }
    } finally {
      if (selectedLesson.current === lessonId) setCheckingQuiz(false);
    }
  };

  // Handle selecting a lesson
  const handleLessonSelect = async (lesson) => {
    selectedLesson.current = lesson.id;
    setCheckingQuiz(false);
    setCurrentLesson(lesson);
    if (course.studio_managed) window.scrollTo(0, 0);
    setLessonQuiz(null);

    // Only check for quiz if the lesson is completed
    if (completedLessons.includes(lesson.id)) {
      await checkLessonQuiz(lesson.id);
    }
  };

  const handleLessonComplete = async (lessonId, completed) => {
    try {
      const response = await enrollmentsAPI.updateProgress({
        lesson_id: lessonId,
        completed: Boolean(completed),
      });

      setCompletedLessons(response.data.completed_lessons);

      if (completed) {
        toast.success('Lesson marked as complete!');

        // Check whether this lesson has a quiz
        await checkLessonQuiz(lessonId);
      } else {
        setLessonQuiz(null);
      }
    } catch (error) {
      console.error('Failed to update progress:', error);
      toast.error('Failed to update progress');
    }
  };

  const progressPercentage =
    lessons.length > 0
      ? Math.round(
          (completedLessons.length / lessons.length) * 100
        )
      : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <StudentSidebar />

        <main className="lg:ml-64 p-8 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent" />
        </main>
      </div>
    );
  }

  if (!hasAccess || !course) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {course.studio_managed ? (
        <div className="hidden lg:block"><StudentSidebar /></div>
      ) : <StudentSidebar />}

      <main className="lg:ml-64" data-testid="course-player">
        {/* Header */}
        <div className={course.studio_managed ? 'bg-[#102B5B] p-5' : 'bg-secondary p-6'}>
          <Link
            to="/dashboard/courses"
            className="inline-flex items-center text-white/70 hover:text-white mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to My Courses
          </Link>

          <h1 className="font-serif text-2xl font-bold text-white">
            {course.title}
          </h1>

          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-white/70 mb-2">
              <span>Progress</span>
              <span>{progressPercentage}%</span>
            </div>

            <div className="w-full bg-white/20 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-0">
          {/* Video Player */}
          <div className="lg:col-span-2 min-w-0 p-4 sm:p-6">
            {currentLesson ? (
              <div>
                {course.studio_managed ? (
                  <LessonReading lesson={currentLesson} />
                ) : (
                <div className="video-container bg-black rounded-lg overflow-hidden mb-6">
                  {currentLesson.video_url ? (
                    <video
                      key={currentLesson.id}
                      controls
                      className="w-full"
                      poster="https://images.unsplash.com/photo-1665586510291-ae722d1d1f00?crop=entropy&cs=srgb&fm=jpg&q=85"
                    >
                      <source
                        src={currentLesson.video_url}
                        type="video/mp4"
                      />
                      Your browser does not support the video tag.
                    </video>
                  ) : (
                    <div className="flex items-center justify-center min-h-[300px] bg-muted">
                      <p className="text-muted-foreground">
                        Video coming soon
                      </p>
                    </div>
                  )}
                </div>

                )}
                {/* Lesson Controls */}
                {course.studio_managed && (
                  <div className="flex flex-wrap justify-between my-5 gap-2">
                    <Button variant="outline" disabled={currentLesson.order <= 1}
                            onClick={() => handleLessonSelect(lessons[currentLesson.order - 2])}>Previous lesson</Button>
                    <Button disabled={currentLesson.order >= lessons.length}
                            onClick={() => handleLessonSelect(lessons[currentLesson.order])}>Next lesson</Button>
                  </div>
                )}
                <div className="flex flex-col items-end gap-3">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id={`complete-${currentLesson.id}`}
                      checked={completedLessons.includes(
                        currentLesson.id
                      )}
                      onCheckedChange={(checked) =>
                        handleLessonComplete(
                          currentLesson.id,
                          checked
                        )
                      }
                    />

                    <label
                      htmlFor={`complete-${currentLesson.id}`}
                      className="text-sm font-medium cursor-pointer"
                    >
                      Mark as complete
                    </label>
                  </div>

                  {/* Quiz Button */}
                  {completedLessons.includes(currentLesson.id) && (
                    <>
                      {checkingQuiz ? (
                        <Button
                          disabled
                          className="bg-primary"
                        >
                          Checking quiz...
                        </Button>
                      ) : lessonQuiz ? (
                        <Button
                          onClick={() =>
                            navigate(
                              `/dashboard/quiz/${lessonQuiz.id}`
                            )
                          }
                          className="bg-primary"
                        >
                          Take Quiz
                          <ChevronRight className="w-4 h-4 ml-2" />
                        </Button>
                      ) : null}
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-16">
                <Play className="w-16 h-16 text-muted-foreground mx-auto mb-4" />

                <p className="text-muted-foreground">
                  No lessons available yet
                </p>
              </div>
            )}
            {course.studio_managed&&<StudioAssessments key={courseId} courseId={courseId} completed={completedLessons}/>}
          </div>

          {/* Lesson List */}
          <div className="border-l border-border bg-card">
            <div className="p-4 border-b border-border">
              <h3 className="font-serif font-bold text-secondary">
                Course Content
              </h3>

              <p className="text-sm text-muted-foreground">
                {completedLessons.length} of {lessons.length} completed
              </p>
            </div>

            <div className="max-h-[calc(100vh-300px)] overflow-y-auto">
              {lessons.map((lesson, index) => {
                const isCompleted = completedLessons.includes(
                  lesson.id
                );

                const isCurrent =
                  currentLesson?.id === lesson.id;

                return (
                  <React.Fragment key={lesson.id}>
                  {lesson.module_id && lessons[index-1]?.module_id !== lesson.module_id &&
                   <h4 className="bg-slate-100 p-4 text-sm font-semibold text-secondary break-words">
                     Module {lesson.module_number} · {lesson.module_title}
                   </h4>}
                  <button aria-current={isCurrent ? 'step' : undefined}
                    type="button"
                    onClick={() => handleLessonSelect(lesson)}
                    className={`w-full text-left p-4 border-b border-border/50 hover:bg-muted/50 transition-colors ${
                      isCurrent
                        ? 'bg-primary/10 border-l-4 border-l-primary'
                        : ''
                    }`}
                    data-testid={`lesson-${lesson.id}`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          isCompleted
                            ? 'bg-green-100'
                            : 'bg-muted'
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle className="w-5 h-5 text-green-600" />
                        ) : (
                          <span className="text-sm font-medium text-muted-foreground">
                            {index + 1}
                          </span>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p
                          className={`font-medium text-sm truncate ${
                            isCurrent
                              ? 'text-primary'
                              : 'text-secondary'
                          }`}
                        >
                          {lesson.title}
                        </p>
                      </div>

                      {isCurrent && (
                        <ChevronRight className="w-4 h-4 text-primary" />
                      )}
                    </div>
                  </button>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default CoursePlayer;
