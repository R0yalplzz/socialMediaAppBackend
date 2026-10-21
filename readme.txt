1.38
connect(mongo_url)
  .then(()=>{
    console.log("MongoDB connected");
    app.listen(port, () => {console.log(`Server started on port ${port}`);
  });
})
  .catch((err) => console.log(err));