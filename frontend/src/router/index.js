import { createRouter, createWebHistory } from 'vue-router'
import StudentsView from '@/views/StudentsView.vue'
import CoursesView from '@/views/CoursesView.vue'
import EnrollmentsView from '@/views/EnrollmentsView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/students' },
    { path: '/students', name: 'students', component: StudentsView, meta: { title: 'Students' } },
    { path: '/courses', name: 'courses', component: CoursesView, meta: { title: 'Courses' } },
    {
      path: '/enrollments',
      name: 'enrollments',
      component: EnrollmentsView,
      meta: { title: 'Enrollments' },
    },
    { path: '/:pathMatch(.*)*', redirect: '/students' },
  ],
})

router.afterEach((to) => {
  document.title = `${to.meta.title ?? 'Home'} | Student Management System`
})

export default router
