const http = require("node:http");
const fs = require("node:fs");

const studentsJson = fs.readFileSync("./students.json");
const students = JSON.parse(studentsJson);

const coursesJson = fs.readFileSync("./courses.json");
const courses = JSON.parse(coursesJson);

const departmentsJson = fs.readFileSync("./departments.json");
const departments = JSON.parse(departmentsJson);

// console.log(students, courses, departments);


const server = http.createServer((req, res) => {
    // enhancement code with to more readable
    const { url, method } = req;
    function responseData(statusCode, data) {
        res.statusCode = statusCode;
        res.setHeader("content-type", "application/json");
        res.end(JSON.stringify(data));
        } 
        // start student API

  // 1- get all students >>>>>>>>>> GIT
  if (url === "/students" && method === "GET") {
    responseData(200, students);
  }

  // 2- add student>>>>>>>>>> GIT
  else if (url === "/students" && method === "POST") {
    data = "";
    req.on("data", (chunk) => {
      data += chunk.toString("utf8");

      try {
        const student = JSON.parse(data);

        // condition to let the email and id are unique
        students.find(
          (std) => std.email === student.email || std.id === student.id
        )
          ?
          responseData(409, {
            message: "email or id is exist",
          })
          :
          
        students.push(student);
        student.id = students.length;
        fs.writeFileSync("./students.json", JSON.stringify(students));
        responseData(201, students);
      } catch (err) {
        res.statusCode = 404;
        res.end(
          JSON.stringify({
            message: "exist Error",
          })
        );
      }
    });
  }

  // 3- get Allstudents department and courses related to the department >>>> GIT
  else if (url.startsWith("/students/") && method === "GET") {
    const departmentId = url.split("/")[2];
    const department = departments.filter((dep) => dep.id == departmentId); // return array
    const depName = department[0].name;
    const coursesInDep = courses.filter(
      (course) => course.departmentID == departmentId
    );
    const courseMapping = coursesInDep.map((course) => {
      return {
        id: course.id,
        name: course.name,
      };
    });
    const stdMapping = students.map((std) => {
      return {
        id: std.id,
        name: std.name,
        email: std.email,
        department: {
          id: std.departmentID,
          name: depName,
        },
        courses: courseMapping,
      };
    });
    const studentInDep = stdMapping.filter(
      (std) => std.department.id == departmentId
    );

    responseData(200, studentInDep);
  }
  // 4- delete student  >>>>>>> DELETE
  else if (url.startsWith("/students/") && method === "DELETE") {
    const stdId = url.split("/")[2];
    const stdIndex = students.findIndex((std) => std.id === +stdId);
    if (stdIndex === -1)  responseData(404, {message: "studentId is not found",});
         else {
             students.splice(stdIndex, 1);
             fs.writeFileSync("./students.json", JSON.stringify(students));
             responseData(200, students);
    }
  }
  // 5- update student >>>>>>>> PUT
  else if (url.startsWith("/students/") && method === "PUT") {
    const stdId = url.split("/")[2];
    const stdIndex = students.findIndex((std) => std.id === +stdId);

         if (stdIndex === -1)  responseData(404, {message: "studentId is not found",});    
    else {
      data = "";
      req.on("data", (chunk) => {
        data += chunk.toString();

        try {
          const newStd = JSON.parse(data);
          if (students[stdIndex].name) students[stdIndex].name = newStd.name;
          if (students[stdIndex].email) students[stdIndex].email = newStd.email;
          if (students[stdIndex].password)
            students[stdIndex].password = newStd.password;
          if (students[stdIndex].departmentID)
            students[stdIndex].departmentID = newStd.departmentID;

          fs.writeFileSync("./students.json", JSON.stringify(students));
          responseData(200, students);
        } catch (err) {
            responseData(404, {message: "exist Error",});
        }
      });
    }
  }
  // 6- search for a student by id >>>>>>>>> GET
  else if (url.startsWith("/searchStudent/") && method === "GET") {
    const stdId = url.split("/")[2];
    const requiredStd = students.filter((std) => std.id === +stdId);

    responseData(200, requiredStd);
  }
  // finish student API **********************************

  // start course API
  // 1- get all courses >>>> GET
  else if (url === "/courses" && method === "GET") {
    responseData(200, courses);
  }
  // 2- add courses >>>>>>>>>>> POST
  else if (url === "/courses" && method === "POST") {
    data = "";
    req.on("data", (chunk) => {
      data += chunk.toString();

      try {
        const newCourse = JSON.parse(data);
        courses.push(newCourse);
        newCourse.id = courses.length;
        fs.writeFileSync("./courses.json", JSON.stringify(courses));
        responseData(201, courses);
      } catch (err) {
            responseData(404, {message: "exist Error",});
      }
    });
  }
  // 3- update course >>>>>>>> PUT
  else if (url.startsWith("/courses/") && method === "PUT") {
    const courseID = url.split("/")[2];
    const courseIndex = courses.findIndex((course) => course.id == courseID);
    if (courseIndex === -1) responseData(404, {message: "courseId is not found",});
     else {
      data = "";
      req.on("data", (chunk) => {
        data += chunk.toString();

        try {
          const cours = JSON.parse(data);
          if (courses[courseIndex].name) courses[courseIndex].name = cours.name;
          if (courses[courseIndex].content)
            courses[courseIndex].content = cours.content;
          if (courses[courseIndex].departmentID)
            courses[courseIndex].departmentID = cours.departmentID;
          fs.writeFileSync("./courses.json", JSON.stringify(courses));
          responseData(200, courses);
        } catch (err) {
         responseData(404, {message: "exist Error",});
        }
      });
    }
    }
    // 4- Get specific course by id >>>>>>>>>>> GET 
    else if(url.startsWith("/courses/") && method === "GET"){
        const courseId = url.split("/")[2];
        const requiredCourse = courses.filter(course => course.id == courseId);
        responseData(200, requiredCourse);
    }
    // 5- delete course 
    else if(url.startsWith("/courses/") && method === "DELETE"){
        const courseId = url.split("/")[2];
        const courseIndex = courses.findIndex(course => course.id == courseId);
        courses.splice(courseIndex , 1);
        fs.writeFileSync("./courses.json" , JSON.stringify(courses));
        responseData(200, courses);

    }
    // finish course API **********************************
    //start department API
    // 1- get all departments >>>>>>>>> GET
    else if(url === "/departments" && method === "GET"){
            responseData(200, departments);
    }
    // 2- add department >>>>>>>>>>> POST
    else if(url === "/departments" && method === "POST"){

        data = '';

        req.on("data",(chunk)=>{
            data+= chunk.toString();

            try{
                const newDepartment = JSON.parse(data);
                departments.push(newDepartment);
                newDepartment.id = departments.length;
                fs.writeFileSync("./departments.json",JSON.stringify(departments))
                responseData(201, departments);

            }
            catch(err){
               responseData(404, {message: "exist Error",});
            }

        })
    }
    // 3- Get specific department by Id
    else if(url.startsWith("/departments/") && method === "GET"){
        const departmentId = url.split("/")[2];
        const requiredDepartment = departments.filter(dep => dep.id == departmentId);
        responseData(200, requiredDepartment);
    }
    // 4- update department 
    else if(url.startsWith("/departments/") && method === "PUT"){
        const depId = url.split("/")[2];
        const depIndex = departments.findIndex(dep => dep.id == depId);
        data = '';
        req.on("data",(chunk)=>{
            data += chunk.toString();

            try{
                const updateDep = JSON.parse(data);
                if(departments[depIndex].name) departments[depIndex].name = updateDep.name;
                fs.writeFileSync("./departments.json",JSON.stringify(departments));
                responseData(200, departments);

            } catch(err){
                responseData(404, {message: "exist Error",});
            }
        })

    }
    // 5- delete department
    else if(url.startsWith("/departments/") && method === "DELETE"){
        const depId = +url.split("/")[2];
        const filterDep = departments.filter(dep => dep.id !== depId ); // كدا انا برجع الداتا كلها اللي من غير القسم اللي الاي دي بتاعه كذا 
        fs.writeFileSync("./departments.json",JSON.stringify(filterDep));
        responseData(200, filterDep);
    }
    // finish department API **********************************
    // if url not found
  else {
    responseData(404, { message: "url not found" });
  }
});

server.listen(3000, (err) => {
  if (err) {
    console.log(err);
    return;
  }
  console.log("server is running on port 3000");
});
